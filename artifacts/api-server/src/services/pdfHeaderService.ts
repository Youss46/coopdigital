/**
 * Service en-tête/pied-de-page PDF — logo dynamique par coopérative
 * Récupère le logo depuis l'object storage ou utilise le logo CoopDigital par défaut.
 * Cache mémoire : config 5 min, logo 30 min.
 */
import PDFDocument from "pdfkit";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { getConfig } from "./configService";
import { ObjectStorageService, ObjectNotFoundError } from "../lib/objectStorage";
import { logger } from "../lib/logger";

type PdfDoc = InstanceType<typeof PDFDocument>;

// Résolution du chemin logo robuste : priorité à __dirname (disponible dans le
// bundle ESM via le banner esbuild), sinon repli sur process.cwd().
// Cela garantit que le logo est trouvé en production (Railway, Docker) même
// quand le répertoire courant diffère du répertoire du binaire.
function resolveDefaultLogoPath(): string {
  try {
    // Dans le bundle ESM produit par esbuild, __dirname est injecté via le banner.
    // Dans le code TypeScript source (tsx / ts-node), import.meta.url est disponible.
    const dir =
      typeof __dirname !== "undefined"
        ? __dirname
        : path.dirname(fileURLToPath(import.meta.url));
    // En production : dist/public/logo-192.png (build.mjs copie public/ → dist/public/)
    const distPath = path.join(dir, "public", "logo-192.png");
    if (fs.existsSync(distPath)) return distPath;
    // En développement : le cwd est artifacts/api-server/, public/ est à sa racine
    const cwdPath = path.join(process.cwd(), "public", "logo-192.png");
    if (fs.existsSync(cwdPath)) return cwdPath;
    return distPath; // chemin canonique même s'il manque (l'erreur sera gérée plus bas)
  } catch {
    return path.join(process.cwd(), "public", "logo-192.png");
  }
}

const DEFAULT_LOGO_PATH = resolveDefaultLogoPath();
const objectStorageService = new ObjectStorageService();

// ── Caches mémoire ────────────────────────────────────────────────────────────
interface Entry<T> { data: T; ts: number }
const CONFIG_TTL = 5 * 60 * 1000;   // 5 min
const LOGO_TTL   = 30 * 60 * 1000;  // 30 min

type CoopConfig = Awaited<ReturnType<typeof getConfig>>;
const configCache = new Map<number, Entry<CoopConfig>>();
const logoCache   = new Map<number, Entry<{ buffer: Buffer; source: "cooperative" | "default" }>>();

// ── Helpers cache ─────────────────────────────────────────────────────────────

async function getCachedConfig(cooperativeId: number): Promise<CoopConfig> {
  const hit = configCache.get(cooperativeId);
  if (hit && Date.now() - hit.ts < CONFIG_TTL) return hit.data;
  const data = await getConfig(cooperativeId);
  configCache.set(cooperativeId, { data, ts: Date.now() });
  return data;
}

export function invalidateLogoCache(cooperativeId: number): void {
  logoCache.delete(cooperativeId);
  configCache.delete(cooperativeId);
}

// ── Récupération du buffer logo ───────────────────────────────────────────────

async function fetchFromStorage(logoUrl: string): Promise<Buffer> {
  // logoUrl stocké en DB : "/api/storage/objects/uploads/<uuid>"
  // On strip "/api/storage" pour obtenir le chemin d'entité
  const entityPath = logoUrl.replace(/^\/api\/storage/, "");
  const file = await objectStorageService.getObjectEntityFile(entityPath);
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    const stream = file.createReadStream();
    stream.on("data", (c: Buffer) => chunks.push(c));
    stream.on("end", () => resolve(Buffer.concat(chunks)));
    stream.on("error", reject);
  });
}

async function getLogoBuffer(
  cooperativeId: number,
): Promise<{ buffer: Buffer; source: "cooperative" | "default" }> {
  const hit = logoCache.get(cooperativeId);
  if (hit && Date.now() - hit.ts < LOGO_TTL) return hit.data;

  const config = await getCachedConfig(cooperativeId);
  let result: { buffer: Buffer; source: "cooperative" | "default" };

  const readDefaultLogo = (): Buffer | null => {
    try {
      return fs.readFileSync(DEFAULT_LOGO_PATH);
    } catch (err) {
      logger.warn({ err, path: DEFAULT_LOGO_PATH }, "Logo par défaut introuvable — PDF sans logo");
      return null;
    }
  };

  if (config?.logoUrl) {
    try {
      let buffer: Buffer;
      if (config.logoUrl.startsWith("data:")) {
        // Logo stocké en base64 data URL (nouveau format)
        const base64Data = config.logoUrl.split(",")[1] ?? "";
        buffer = Buffer.from(base64Data, "base64");
      } else {
        // Ancien format : Object Storage path
        buffer = await fetchFromStorage(config.logoUrl);
      }
      result = { buffer, source: "cooperative" };
    } catch (err) {
      if (!(err instanceof ObjectNotFoundError)) {
        logger.warn({ err, cooperativeId }, "Logo coop inaccessible — utilisation logo par défaut");
      }
      const fallback = readDefaultLogo();
      result = fallback
        ? { buffer: fallback, source: "default" }
        : { buffer: Buffer.alloc(0), source: "default" };
    }
  } else {
    const defaultBuf = readDefaultLogo();
    result = defaultBuf
      ? { buffer: defaultBuf, source: "default" }
      : { buffer: Buffer.alloc(0), source: "default" };
  }

  logoCache.set(cooperativeId, { data: result, ts: Date.now() });
  return result;
}

// ── En-tête ───────────────────────────────────────────────────────────────────

export interface DrawHeaderOptions {
  /** Titre affiché dans la boîte droite, ex: "FICHE MEMBRE" */
  titre_document?: string;
  /** Référence sous le titre, ex: "MBR-0042" */
  reference?: string;
  /** Taille de la référence, en points (défaut: 7.5) */
  reference_font_size?: number;
  /** Mettre la référence en gras (défaut: false) */
  reference_bold?: boolean;
  /** Afficher le numéro d'agrément (défaut: true) */
  show_agrement?: boolean;
  /** Position Y où positionner le curseur après l'en-tête (défaut: 98) */
  hauteur_reservee?: number;
}

export async function drawHeader(
  doc: PdfDoc,
  cooperativeId: number,
  options: DrawHeaderOptions = {},
): Promise<void> {
  const [config, { buffer: logoBuffer, source: logoSource }] = await Promise.all([
    getCachedConfig(cooperativeId),
    getLogoBuffer(cooperativeId),
  ]);

  const couleur      = config?.couleurPrimaire   || "#1a4731";
  const pageWidth    = doc.page.width;
  const marginLeft   = 40;
  const marginRight  = 40;
  const contentWidth = pageWidth - marginLeft - marginRight;
  const hasTitre     = Boolean(options.titre_document);
  const titreBoxW    = 123;
  const referenceFontSize = options.reference_font_size ?? 7.5;
  const titreBoxH = options.reference
    ? Math.max(40, referenceFontSize + 36)
    : 40;

  // ── Barre colorée en haut (4px) ─────────────────────────────────────────────
  doc.save().rect(0, 0, pageWidth, 4).fill(couleur).restore();

  // ── Logo gauche (72×72) ──────────────────────────────────────────────────────
  // Le logo doit rester lisible sur les reçus imprimés, sans empiéter sur la
  // zone de texte qui est recalculée à partir de cette largeur.
  const logoSize = 72;
  const logoX    = marginLeft;
  const logoY    = 8;
  if (logoBuffer.length > 0) {
    try {
      doc.image(logoBuffer, logoX, logoY, {
        width: logoSize,
        height: logoSize,
        fit: [logoSize, logoSize],
      });
    } catch (_) {
      // Format non supporté par PDFKit (SVG, WebP, etc.) → repli sur logo par défaut
      if (logoSource === "cooperative") {
        try {
          const fallback = fs.readFileSync(DEFAULT_LOGO_PATH);
          doc.image(fallback, logoX, logoY, {
            width: logoSize,
            height: logoSize,
            fit: [logoSize, logoSize],
          });
        } catch (_2) { /* logo facultatif */ }
      }
    }
  }

  // ── Infos coopérative (centre) ───────────────────────────────────────────────
  const infoX     = logoX + logoSize + 12;
  const infoWidth = contentWidth - logoSize - 12 - (hasTitre ? titreBoxW + 16 : 0);

  // Toutes les lignes de l'identité sont contraintes à la largeur disponible.
  // Un nom ou un IBAN long ne doit jamais déborder dans la boîte du document
  // ni revenir à la marge gauche (comportement PDFKit lorsque la ligne est
  // trop longue et que le curseur n'est pas repositionné).
  // Ne jamais élargir artificiellement cette zone : elle doit rester avant la
  // boîte de titre, y compris sur un format de page plus étroit que l'A4.
  const infoTextWidth = Math.max(1, infoWidth);
  const lineHeight = (fontSize: number): number => fontSize * 1.15;
  const drawInfoBlock = (
    text: string,
    y: number,
    font: string,
    fontSize: number,
    color: string,
  ): number => {
    doc
      .font(font)
      .fontSize(fontSize)
      .fillColor(color)
      .text(text, infoX, y, {
        width: infoTextWidth,
        lineBreak: true,
        lineGap: 0,
      });
    return doc.heightOfString(text, { width: infoTextWidth, lineGap: 0 });
  };

  const nomComplet = config?.nomComplet || "CoopDigital";
  // Deux lignes maximum dans la plupart des cas, en réduisant légèrement la
  // taille pour préserver une entête compacte lorsque la boîte titre est là.
  let nomFontSize = 12.5;
  while (
    nomFontSize > 9 &&
    (doc.font("Helvetica-Bold").fontSize(nomFontSize).heightOfString(nomComplet, {
      width: infoTextWidth,
      lineGap: 0,
    }) > lineHeight(nomFontSize) * 2.15)
  ) {
    nomFontSize -= 0.5;
  }

  let currentY = 16;
  currentY += drawInfoBlock(nomComplet, currentY, "Helvetica-Bold", nomFontSize, couleur) + 2;

  // ── Slogan (optionnel, italique, sous le nom) ─────────────────────────────────
  if (config?.slogan) {
    currentY += drawInfoBlock(config.slogan, currentY, "Helvetica-Oblique", 7.5, "#555555") + 2;
  }

  // Ligne 1 : localisation (adresse · ville)
  const locParts: string[] = [];
  if (config?.adresse) locParts.push(config.adresse);
  if (config?.ville)   locParts.push(config.ville);
  const locLine = locParts.join(" · ");

  // Ligne 2 : contact (Tél · email)
  const contactParts: string[] = [];
  if (config?.telephone) contactParts.push(`Tél : ${config.telephone}`);
  if (config?.email)     contactParts.push(config.email);
  const contactLine = contactParts.join(" · ");

  if (locLine) {
    currentY += drawInfoBlock(locLine, currentY, "Helvetica", 8, "#444444") + 1;
  }
  if (contactLine) {
    currentY += drawInfoBlock(contactLine, currentY, "Helvetica", 8, "#444444") + 1;
  }

  if (config?.numeroAgrement && options.show_agrement !== false) {
    currentY += drawInfoBlock(
      `Agrément N° ${config.numeroAgrement}`,
      currentY,
      "Helvetica-Oblique",
      7.5,
      "#777777",
    ) + 1;
  }

  // ── Coordonnées bancaires (optionnel) ────────────────────────────────────────
  const bankParts: string[] = [];
  if (config?.banquePrincipale)     bankParts.push(`Banque : ${config.banquePrincipale}`);
  if (config?.numeroCompteBancaire) bankParts.push(`Cpte N° ${config.numeroCompteBancaire}`);
  if (config?.iban)                 bankParts.push(`IBAN : ${config.iban}`);
  const bankLine = bankParts.join("  ·  ");
  const hasBankLine = bankLine.length > 0;

  if (hasBankLine) {
    currentY += drawInfoBlock(bankLine, currentY, "Helvetica", 7, "#666666");
  }

  // Le séparateur et le curseur suivent la hauteur réellement utilisée. Cela
  // évite que les coordonnées bancaires recouvrent la ligne ou le contenu.
  const separatorY = Math.max(88, Math.ceil(currentY + 6));

  // ── Boîte titre document (droite) ────────────────────────────────────────────
  if (hasTitre) {
    const titreX = pageWidth - marginRight - titreBoxW + 8;
    const titreY = 12;

    doc.save().rect(titreX - 8, titreY - 4, titreBoxW, titreBoxH).fill(couleur).restore();

    doc
      .font("Helvetica-Bold")
      .fontSize(8.5)
      .fillColor("#ffffff")
      .text(options.titre_document!.toUpperCase(), titreX, titreY + 3, {
        width: titreBoxW - 8,
        align: "center",
        lineBreak: false,
      });

    if (options.reference) {
      doc
        .font(options.reference_bold ? "Helvetica-Bold" : "Helvetica")
        .fontSize(referenceFontSize)
        .fillColor("#ffffff")
        .text(options.reference, titreX - 8, titreY + 22, {
          width: titreBoxW,
          align: "center",
          lineBreak: false,
        });
    }

    const dateGen = new Date().toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    doc
      .font("Helvetica")
      .fontSize(6.5)
      .fillColor("#888888")
      .text(`Généré le ${dateGen}`, titreX - 8, titreY + 46, {
        width: titreBoxW,
        align: "center",
        lineBreak: false,
      });
  }

  // ── Ligne séparatrice ────────────────────────────────────────────────────────
  doc
    .moveTo(marginLeft, separatorY)
    .lineTo(pageWidth - marginRight, separatorY)
    .strokeColor(couleur)
    .lineWidth(1)
    .stroke();

  // ── Filigrane si logo par défaut ─────────────────────────────────────────────
  if (logoSource === "default") {
    doc
      .font("Helvetica")
      .fontSize(6)
      .fillColor("#cccccc")
      .text("Powered by CoopDigital — M15 Tech", marginLeft, separatorY + 4, {
        width: contentWidth,
        align: "right",
        lineBreak: false,
      });
  }

  // ── Repositionne le curseur ───────────────────────────────────────────────────
  doc.x = marginLeft;
  const minimumBodyY = Math.max(
    separatorY + 14,
    hasBankLine ? 110 : 96,
  );
  // Certains documents indiquent une hauteur réservée fixe. Elle ne doit pas
  // pouvoir faire commencer le contenu avant la fin d'un en-tête qui a dû
  // revenir à la ligne.
  doc.y = Math.max(options.hauteur_reservee ?? 0, minimumBodyY);
}

// ── Pied de page ──────────────────────────────────────────────────────────────

export async function drawFooter(
  doc: PdfDoc,
  cooperativeId: number,
  numeroPage: number,
  totalPages: number,
): Promise<void> {
  const config = await getCachedConfig(cooperativeId);

  const couleur      = config?.couleurPrimaire || "#1a4731";
  const pageWidth    = doc.page.width;
  const pageHeight   = doc.page.height;
  const marginLeft   = 40;
  const marginRight  = 40;
  const contentWidth = pageWidth - marginLeft - marginRight;
  const footerY      = pageHeight - 32;

  // PDFKit déclenche continueOnNewPage() dès que doc.y > page.maxY()
  // (= page.height - margin.bottom).  Le footer est dessiné à pageHeight-32,
  // soit 810 pt pour A4 avec marge basse de 50 pt (maxY = 791.89 pt).
  // Sans cette neutralisation temporaire chaque appel .text() du footer
  // crée une page vide supplémentaire.
  const savedBottomMargin = doc.page.margins.bottom;
  doc.page.margins.bottom = 0;

  doc
    .moveTo(marginLeft, footerY - 6)
    .lineTo(pageWidth - marginRight, footerY - 6)
    .strokeColor("#dddddd")
    .lineWidth(0.5)
    .stroke();

  const piedTexte =
    config?.piedDePagePdf ??
    `${config?.nomComplet ?? "CoopDigital"} — Document confidentiel`;

  doc
    .font("Helvetica")
    .fontSize(7)
    .fillColor("#888888")
    .text(piedTexte, marginLeft, footerY, {
      width: contentWidth - 60,
      lineBreak: false,
    });

  doc
    .font("Helvetica-Bold")
    .fontSize(7)
    .fillColor(couleur)
    .text(
      `Page ${numeroPage} / ${totalPages}`,
      pageWidth - marginRight - 55,
      footerY,
      { width: 55, align: "right", lineBreak: false },
    );

  doc.page.margins.bottom = savedBottomMargin;
}
