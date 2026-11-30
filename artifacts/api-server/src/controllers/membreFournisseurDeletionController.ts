import { type Request, type Response } from "express";
import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

type ReferenceCandidate = {
  schema_name: string;
  table_name: string;
  column_name: string;
};

type DeletionResult =
  | { kind: "deleted" }
  | { kind: "not_found" }
  | { kind: "not_member_supplier" }
  | { kind: "linked" };

const MESSAGE_LIEN_EXISTANT =
  "Suppression impossible : des opérations ou des historiques sont liés à ce membre ou à son profil fournisseur. Désactivez-le pour conserver l’historique.";

function quoteIdentifier(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

async function hasReferences(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  table: "membres" | "fournisseurs",
  id: number,
): Promise<boolean> {
  const candidates = await tx.execute<ReferenceCandidate>(sql`
    WITH cible AS (
      SELECT relation.oid, attribute.attnum
      FROM pg_class relation
      JOIN pg_namespace namespace ON namespace.oid = relation.relnamespace
      JOIN pg_attribute attribute ON attribute.attrelid = relation.oid
      WHERE namespace.nspname = 'public'
        AND relation.relname = ${table}
        AND relation.relkind IN ('r', 'p')
        AND attribute.attname = 'id'
        AND attribute.attnum > 0
        AND NOT attribute.attisdropped
    )
    SELECT DISTINCT
      reference_namespace.nspname AS schema_name,
      reference_table.relname AS table_name,
      reference_column.attname AS column_name
    FROM pg_class reference_table
    JOIN pg_namespace reference_namespace ON reference_namespace.oid = reference_table.relnamespace
    JOIN pg_attribute reference_column ON reference_column.attrelid = reference_table.oid
    CROSS JOIN cible
    LEFT JOIN pg_constraint foreign_key
      ON foreign_key.conrelid = reference_table.oid
      AND foreign_key.contype = 'f'
      AND pg_catalog.array_length(foreign_key.conkey, 1) = 1
      AND foreign_key.conkey[1] = reference_column.attnum
      AND foreign_key.confrelid = cible.oid
      AND foreign_key.confkey[1] = cible.attnum
    WHERE reference_namespace.nspname NOT IN ('pg_catalog', 'information_schema')
      AND reference_table.relkind IN ('r', 'p')
      AND reference_column.attnum > 0
      AND NOT reference_column.attisdropped
      AND (
        foreign_key.oid IS NOT NULL
        OR (
          ${table} = 'membres'
          AND reference_column.attname IN ('membre_id', 'membre_delegue_id', 'mandataire_id')
        )
        OR (
          ${table} = 'fournisseurs'
          AND reference_column.attname = 'fournisseur_id'
        )
        OR (
          reference_column.attname = 'tiers_id'
          AND EXISTS (
            SELECT 1
            FROM pg_attribute type_column
            WHERE type_column.attrelid = reference_table.oid
              AND type_column.attname = 'tiers_type'
              AND type_column.attnum > 0
              AND NOT type_column.attisdropped
          )
        )
      )
      AND NOT (
        ${table} = 'membres'
        AND reference_namespace.nspname = 'public'
        AND reference_table.relname = 'fournisseurs'
        AND reference_column.attname = 'membre_id'
      )
  `);

  for (const candidate of candidates.rows) {
    const relation = `${quoteIdentifier(candidate.schema_name)}.${quoteIdentifier(candidate.table_name)}`;
    const column = quoteIdentifier(candidate.column_name);
    const tiersTypeFilter = candidate.column_name === "tiers_id"
      ? ` AND ${quoteIdentifier("tiers_type")} IN (${
        table === "membres" ? "'membre', 'membre_delegue'" : "'fournisseur_ext'"
      })`
      : "";
    const result = await tx.execute<{ hasReference: boolean }>(sql.raw(
      `SELECT EXISTS (SELECT 1 FROM ${relation} WHERE ${column} = ${id}${tiersTypeFilter} LIMIT 1) AS "hasReference"`,
    ));
    if (result.rows[0]?.hasReference) return true;
  }

  return false;
}

export async function supprimerMembreFournisseurSansOperations(
  req: Request,
  res: Response,
): Promise<void> {
  const cooperativeId = req.user?.cooperativeId;
  const memberId = Number.parseInt(String(req.params["id"] ?? ""), 10);

  if (!cooperativeId) {
    res.status(401).json({ erreur: "Coopérative non associée au compte" });
    return;
  }
  if (!Number.isInteger(memberId) || memberId <= 0) {
    res.status(400).json({ erreur: "ID de membre invalide" });
    return;
  }

  try {
    const result = await db.transaction<DeletionResult>(async (tx) => {
      const member = await tx.execute<{ id: number }>(sql`
        SELECT id
        FROM membres
        WHERE id = ${memberId} AND cooperative_id = ${cooperativeId}
        FOR UPDATE
      `);
      if (member.rows.length === 0) return { kind: "not_found" };

      const suppliers = await tx.execute<{ id: number; type_fournisseur: string }>(sql`
        SELECT id, type_fournisseur
        FROM fournisseurs
        WHERE membre_id = ${memberId}
          AND cooperative_id = ${cooperativeId}
        FOR UPDATE
      `);
      if (suppliers.rows.length !== 1 || suppliers.rows[0]?.type_fournisseur !== "membre") {
        return { kind: "not_member_supplier" };
      }

      const supplierId = suppliers.rows[0]!.id;
      if (
        await hasReferences(tx, "membres", memberId)
        || await hasReferences(tx, "fournisseurs", supplierId)
      ) {
        return { kind: "linked" };
      }

      const deletedSupplier = await tx.execute<{ id: number }>(sql`
        DELETE FROM fournisseurs
        WHERE id = ${supplierId} AND cooperative_id = ${cooperativeId}
        RETURNING id
      `);
      const deletedMember = await tx.execute<{ id: number }>(sql`
        DELETE FROM membres
        WHERE id = ${memberId} AND cooperative_id = ${cooperativeId}
        RETURNING id
      `);

      if (deletedSupplier.rows.length !== 1 || deletedMember.rows.length !== 1) {
        throw new Error("Suppression incomplète du membre fournisseur");
      }
      return { kind: "deleted" };
    });

    if (result.kind === "not_found") {
      res.status(404).json({ erreur: "Membre introuvable dans cette coopérative" });
      return;
    }
    if (result.kind === "not_member_supplier") {
      res.status(409).json({ erreur: "Aucun profil fournisseur membre unique n’est associé à cette fiche." });
      return;
    }
    if (result.kind === "linked") {
      res.status(409).json({ erreur: MESSAGE_LIEN_EXISTANT });
      return;
    }

    res.status(200).json({ message: "Le membre et son profil fournisseur ont été supprimés." });
  } catch (error) {
    if (
      typeof error === "object"
      && error !== null
      && "code" in error
      && error.code === "23503"
    ) {
      res.status(409).json({ erreur: MESSAGE_LIEN_EXISTANT });
      return;
    }
    req.log.error({ err: error }, "Erreur suppression conditionnelle membre fournisseur");
    res.status(500).json({ erreur: "Erreur interne lors de la suppression du membre fournisseur" });
  }
}
