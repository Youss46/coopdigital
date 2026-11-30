import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Request, Response } from "express";

const mocks = vi.hoisted(() => ({
  execute: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock("@workspace/db", () => ({
  db: { transaction: mocks.transaction },
}));

vi.mock("drizzle-orm", () => ({
  sql: Object.assign(
    (strings: TemplateStringsArray, ...values: unknown[]) => ({ strings: Array.from(strings), values }),
    { raw: (query: string) => ({ raw: query }) },
  ),
}));

import { supprimerMembreFournisseurSansOperations } from "../controllers/membreFournisseurDeletionController.js";

function request(id: string): Request {
  return {
    params: { id },
    user: { id: 7, role: "directeur", cooperativeId: 42 },
    log: { error: vi.fn() },
  } as unknown as Request;
}

function response(): Response {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  } as unknown as Response;
}

function setTransactionResults(results: Array<{ rows: unknown[] }>) {
  mocks.execute.mockImplementation(async () => results.shift() ?? { rows: [] });
  mocks.transaction.mockImplementation(async (callback: (tx: { execute: typeof mocks.execute }) => unknown) =>
    callback({ execute: mocks.execute }),
  );
}

describe("suppression conditionnelle d’un membre fournisseur", () => {
  beforeEach(() => {
    mocks.execute.mockReset();
    mocks.transaction.mockReset();
  });

  it("refuse un identifiant invalide sans ouvrir de transaction", async () => {
    const res = response();

    await supprimerMembreFournisseurSansOperations(request("abc"), res);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("supprime le fournisseur et le membre quand aucune référence n’existe", async () => {
    setTransactionResults([
      { rows: [{ id: 15 }] }, // verrou membre
      { rows: [{ id: 31, type_fournisseur: "membre" }] }, // verrou fournisseur associé
      { rows: [{ schema_name: "public", table_name: "livraisons", column_name: "membre_id" }] },
      { rows: [{ hasReference: false }] },
      { rows: [{ schema_name: "public", table_name: "livraisons", column_name: "fournisseur_id" }] },
      { rows: [{ hasReference: false }] },
      { rows: [{ id: 31 }] }, // suppression fournisseur
      { rows: [{ id: 15 }] }, // suppression membre
    ]);
    const res = response();

    await supprimerMembreFournisseurSansOperations(request("15"), res);

    expect(mocks.transaction).toHaveBeenCalledOnce();
    expect(mocks.execute).toHaveBeenCalledTimes(8);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      message: "Le membre et son profil fournisseur ont été supprimés.",
    });
  });

  it("bloque la suppression dès qu’une opération est liée au membre", async () => {
    setTransactionResults([
      { rows: [{ id: 15 }] },
      { rows: [{ id: 31, type_fournisseur: "membre" }] },
      { rows: [{ schema_name: "public", table_name: "avances", column_name: "membre_id" }] },
      { rows: [{ hasReference: true }] },
    ]);
    const res = response();

    await supprimerMembreFournisseurSansOperations(request("15"), res);

    expect(mocks.execute).toHaveBeenCalledTimes(4);
    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      erreur: expect.stringContaining("des opérations ou des historiques"),
    }));
  });

  it("bloque aussi la suppression quand une livraison référence le fournisseur", async () => {
    setTransactionResults([
      { rows: [{ id: 15 }] },
      { rows: [{ id: 31, type_fournisseur: "membre" }] },
      { rows: [] },
      { rows: [{ schema_name: "public", table_name: "livraisons", column_name: "fournisseur_id" }] },
      { rows: [{ hasReference: true }] },
    ]);
    const res = response();

    await supprimerMembreFournisseurSansOperations(request("15"), res);

    expect(mocks.execute).toHaveBeenCalledTimes(5);
    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      erreur: expect.stringContaining("profil fournisseur"),
    }));
  });

  it("bloque les écritures comptables rattachées au fournisseur", async () => {
    setTransactionResults([
      { rows: [{ id: 15 }] },
      { rows: [{ id: 31, type_fournisseur: "membre" }] },
      { rows: [] },
      { rows: [{ schema_name: "public", table_name: "ecritures_comptables", column_name: "tiers_id" }] },
      { rows: [{ hasReference: true }] },
    ]);
    const res = response();

    await supprimerMembreFournisseurSansOperations(request("15"), res);

    expect(mocks.execute).toHaveBeenCalledTimes(5);
    expect(res.status).toHaveBeenCalledWith(409);
  });
});
