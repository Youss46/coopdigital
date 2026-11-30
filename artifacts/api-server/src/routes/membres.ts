import { Router, type IRouter } from "express";
import { authMiddleware } from "../middlewares/auth";
import { checkPermission } from "../middlewares/permissions";
import { auditMiddleware } from "../middlewares/auditMiddleware";
import {
  listMembres,
  getMembreById,
  createMembre,
  updateMembre,
  getMembreByQr,
  getMembreHistorique,
  modifierStatutMembre,
  exportMembresPdf,
  listDeleguesPourMembres,
  transfererRattachement,
  validerMembre,
  rejeterMembre,
  getCartesMembres,
  getMembreCartePdf,
  updateCarteStatut,
  getRepartitionMembres,
  getMembreCertifications,
} from "../controllers/membresController";
import { membresImportUpload, previewMembresImport, importMembres } from "../controllers/membresImportController.js";
import { supprimerMembreFournisseurSansOperations } from "../controllers/membreFournisseurDeletionController";

const router: IRouter = Router();

router.use(authMiddleware);

router.get("/membres/export-pdf",    checkPermission("membres", "exporter"), exportMembresPdf);
router.get("/membres/delegues-list", checkPermission("membres", "lire"),     listDeleguesPourMembres);
router.get("/membres/cartes",        checkPermission("membres", "lire"),     getCartesMembres);
router.get("/membres/repartition",   checkPermission("membres", "lire"),     getRepartitionMembres);
router.post("/membres/import/preview", checkPermission("membres", "importer"), membresImportUpload.single("fichier"), previewMembresImport);
router.post("/membres/import", checkPermission("membres", "importer"), membresImportUpload.single("fichier"), importMembres);
router.get("/membres",               checkPermission("membres", "lire"),     listMembres);
router.post("/membres",              checkPermission("membres", "creer"),    auditMiddleware("membres", "CREATE", { entiteType: "membre" }), createMembre);
router.get("/membres/qr/:token",     checkPermission("membres", "lire"),     getMembreByQr);
router.get("/membres/:id/historique",     checkPermission("membres", "lire"), getMembreHistorique);
router.get("/membres/:id/certifications", checkPermission("membres", "lire"), getMembreCertifications);
router.get("/membres/:id/carte-pdf", checkPermission("membres", "lire"),     getMembreCartePdf);
router.patch("/membres/:id/carte-statut", checkPermission("membres", "modifier"), updateCarteStatut);
router.get("/membres/:id",           checkPermission("membres", "lire"),     getMembreById);
router.delete(
  "/membres/:id",
  checkPermission("membres", "supprimer"),
  auditMiddleware("membres", "DELETE", {
    entiteIdParam: "id",
    entiteType: "membre_fournisseur",
    getDescription: () => "Suppression conditionnelle d’un membre et de son profil fournisseur",
  }),
  supprimerMembreFournisseurSansOperations,
);
router.post("/membres/:id/valider",  checkPermission("membres", "valider"),  auditMiddleware("membres", "UPDATE", { entiteIdParam: "id", entiteType: "membre" }), validerMembre);
router.post("/membres/:id/rejeter",  checkPermission("membres", "rejeter"),  auditMiddleware("membres", "UPDATE", { entiteIdParam: "id", entiteType: "membre" }), rejeterMembre);
router.patch("/membres/:id/statut",  checkPermission("membres", "modifier"), auditMiddleware("membres", "UPDATE", { entiteIdParam: "id", entiteType: "membre" }), modifierStatutMembre);
router.patch("/membres/:id/rattachement", checkPermission("membres", "modifier"), auditMiddleware("membres", "UPDATE", { entiteIdParam: "id", entiteType: "membre" }), transfererRattachement);
router.put("/membres/:id",           checkPermission("membres", "modifier"), auditMiddleware("membres", "UPDATE", { entiteIdParam: "id", entiteType: "membre" }), updateMembre);

export default router;
