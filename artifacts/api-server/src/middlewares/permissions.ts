import { type Request, type Response, type NextFunction } from "express";
import { canOperateSacherie } from "../services/cooperativeSacherieService.js";

// ─── Matrice des permissions RBAC ───────────────────────────────────────────

export const PERMISSIONS: Record<string, Record<string, string[]>> = {

  // MODULE COMPTES & ADMINISTRATION
  users: {
    lire:               ["pca", "directeur", "responsable_tracabilite"],
    creer:              ["pca", "directeur", "responsable_tracabilite"],
    modifier:           ["pca", "directeur", "responsable_tracabilite"],
    supprimer:          ["pca", "directeur"],
    activer:            ["pca", "directeur"],
    creer_agent_terrain:["pca", "directeur", "responsable_tracabilite"],
  },

  // MODULE M01 — MEMBRES
  membres: {
    lire:     ["pca", "directeur", "comptable", "caissier", "responsable_tracabilite", "delegue", "auditeur", "agent_terrain"],
    creer:    ["pca", "directeur", "delegue", "responsable_tracabilite"],
    importer: ["pca", "directeur", "responsable_tracabilite"],
    modifier: ["pca", "directeur", "delegue", "responsable_tracabilite"],
    supprimer:["pca", "directeur", "responsable_tracabilite"],
    exporter: ["pca", "directeur", "comptable", "auditeur"],
    valider:  ["pca", "directeur", "responsable_tracabilite"],
    rejeter:  ["pca", "directeur", "responsable_tracabilite"],
    suspendre:["pca", "directeur"],
  },

  // MODULE MISSIONS TERRAIN
  missions: {
    lire:                ["pca", "directeur", "responsable_tracabilite", "agent_terrain"],
    creer:               ["pca", "directeur", "responsable_tracabilite"],
    modifier:            ["pca", "directeur", "responsable_tracabilite"],
    supprimer:           ["pca", "directeur", "responsable_tracabilite"],
    valider:             ["pca", "directeur", "responsable_tracabilite"],
    executer:            ["agent_terrain"],
    creer_agent_terrain: ["pca", "directeur", "responsable_tracabilite"],
  },

  // MODULE M02 — TRAÇABILITÉ
  tracabilite: {
    lire:             ["pca", "directeur", "responsable_tracabilite", "auditeur"],
    creer_lot:        ["pca", "directeur", "responsable_tracabilite"],
    modifier_lot:     ["pca", "directeur", "responsable_tracabilite"],
    supprimer_lot:    ["pca", "directeur"],
    scanner_qr:       ["pca", "directeur", "responsable_tracabilite", "delegue"],
    exporter_eudr:    ["pca", "directeur", "responsable_tracabilite", "auditeur"],
  },

  // MODULE M03 — STOCKS
  stocks: {
    lire:                ["pca", "directeur", "magasinier", "responsable_tracabilite", "responsable_logistique", "auditeur"],
    entree:              ["pca", "directeur"],
    sortie:              ["pca", "directeur"],
    creer_entrepot:      ["pca", "directeur"],
    modifier_entrepot:   ["pca", "directeur"],
    supprimer_entrepot:  ["pca"],
    voir_alertes:        ["pca", "directeur", "magasinier", "responsable_tracabilite", "responsable_logistique"],
  },

  // Le bon de réception est le parcours d'entrée dédié du Magasinier.
  // Ce droit reste distinct de l'entrée de stock générique.
  bons_reception: {
    lire:    ["pca", "directeur", "magasinier", "auditeur"],
    creer:   ["pca", "directeur", "magasinier"],
    annuler: ["pca", "directeur", "magasinier"],
  },

  logistique: {
    lire: ["pca", "directeur", "magasinier", "responsable_logistique", "auditeur"],
  },

  sacherie: {
    lire:        ["pca", "directeur", "magasinier", "responsable_tracabilite", "responsable_logistique", "auditeur", "sacherie"],
    gerer_types: ["pca", "directeur", "magasinier", "sacherie"],
    mouvement:   ["pca", "directeur", "magasinier", "sacherie"],
    ajuster:     ["pca", "directeur", "magasinier", "sacherie"],
  },

  // MODULE M04 — AVANCES & PAIEMENTS
  avances: {
    lire:      ["pca", "directeur", "comptable", "caissier", "delegue", "auditeur"],
    octroyer:  ["pca", "directeur", "comptable", "caissier", "delegue"],
    rembourser:["pca", "directeur", "comptable", "caissier", "delegue"],
    modifier_plan: ["pca", "directeur", "comptable"],
    annuler:   ["pca", "directeur", "comptable"],
    supprimer: ["pca", "directeur"],
  },

  livraisons: {
    lire:      ["pca", "directeur", "comptable", "caissier", "responsable_tracabilite", "delegue", "magasinier", "auditeur"],
    // Les livraisons sont créées uniquement par les parcours de pesée dédiés.
    creer:     [],
    modifier:  ["pca", "directeur"],
    annuler:   ["pca", "directeur"],
    supprimer: ["pca", "directeur"],
  },

  paiements: {
    lire:     ["pca", "directeur", "comptable", "caissier", "delegue", "auditeur"],
    confirmer:["pca", "directeur", "caissier", "delegue"],
    valider:  ["pca", "directeur", "comptable", "caissier", "delegue"],
    rejeter:  ["pca", "directeur", "comptable", "caissier", "delegue"],
    annuler_rejet: ["pca", "directeur", "comptable", "caissier", "delegue"],
    annuler:  ["pca", "directeur"],
  },

  // MODULE M04 ÉTENDU — EXPORTATEURS & CRÉANCES
  exportateurs: {
    lire:     ["pca", "directeur", "comptable", "responsable_tracabilite", "auditeur"],
    creer:    ["pca", "directeur", "responsable_tracabilite"],
    modifier: ["pca", "directeur", "responsable_tracabilite"],
    supprimer:["pca", "responsable_tracabilite"],
  },

  ventes: {
    lire:      ["pca", "directeur", "comptable", "auditeur"],
    creer:     ["pca", "directeur", "comptable", "responsable_tracabilite"],
    encaisser: ["pca", "directeur", "comptable"],
  },

  creances: {
    lire:                      ["pca", "directeur", "comptable", "auditeur"],
    enregistrer_encaissement:  ["pca", "directeur", "comptable"],
    modifier:                  ["pca", "directeur"],
  },

  // MODULE M05 — COMPTABILITÉ
  comptabilite: {
    lire:                             ["pca", "directeur", "comptable", "auditeur"],
    saisir_ecriture_manuelle:         ["pca", "directeur", "comptable"],
    modifier_ecriture:                ["pca", "directeur"],
    supprimer_ecriture:               ["pca"],
    cloture_exercice:                 ["pca", "directeur"],
    voir_grand_livre:                 ["pca", "directeur", "comptable", "auditeur"],
    voir_balance:                     ["pca", "directeur", "comptable", "auditeur"],
    voir_bilan:                       ["pca", "directeur", "comptable", "auditeur"],
    voir_compte_resultat:             ["pca", "directeur", "comptable", "auditeur"],
    voir_config:                      ["pca", "directeur", "comptable"],
    modifier_config:                  ["pca", "directeur", "comptable"],
    voir_ecritures_attente:           ["pca", "directeur", "comptable"],
    valider_ecriture:                 ["pca", "directeur", "comptable"],
    rejeter_ecriture:                 ["pca", "directeur", "comptable"],
    valider_tout:                     ["pca", "directeur", "comptable"],
    // Plan comptable personnalisé
    voir_plan:                        ["pca", "directeur", "comptable", "auditeur"],
    ajouter_compte:                   ["pca", "directeur", "comptable"],
    modifier_compte:                  ["pca", "directeur", "comptable"],
    desactiver_compte:                ["pca", "directeur"],
    // Paramètres comptes modules
    voir_params:                      ["pca", "directeur", "comptable", "auditeur"],
    modifier_params:                  ["pca", "directeur", "comptable"],
    reset_ohada:                      ["pca", "directeur"],
    // Corrections d'écritures
    corriger:                         ["pca", "directeur", "comptable"],
    voir_historique_corrections:      ["pca", "directeur", "comptable", "auditeur"],
    // Veille IA anomalies comptables
    voir_anomalies_ia:                ["comptable"],
    importer_balance:                 ["pca", "directeur", "comptable"],
    valider_reprise_balance:          ["pca", "directeur", "comptable"],
  },

  // MODULE M06 — REPORTING
  reporting: {
    voir_dashboard:               ["pca", "directeur", "comptable", "caissier", "magasinier", "responsable_tracabilite", "auditeur"],
    generer_rapport_mensuel:      ["pca", "directeur", "comptable"],
    generer_bilan_campagne:       ["pca", "directeur", "comptable"],
    voir_etats_financiers:        ["pca", "directeur", "comptable", "auditeur"],
    generer_fiche_membre:         ["pca", "directeur", "delegue"],
    generer_recu:                 ["pca", "directeur", "comptable", "caissier", "delegue", "magasinier"],
    exporter_donnees_bailleurs:   ["pca", "directeur", "auditeur"],
    generer_rapport_ia:           ["pca", "directeur", "comptable", "auditeur"],
  },

  // MODULE M08 — SALAIRES
  salaires: {
    lire:                ["pca", "directeur", "comptable", "responsable_rh"],
    creer_personnel:     ["comptable", "responsable_rh"],
    modifier_personnel:  ["comptable", "responsable_rh"],
    supprimer_personnel: ["comptable", "responsable_rh"],
    generer_bulletins:   ["comptable", "responsable_rh"],
    valider_bulletins:   ["comptable", "responsable_rh"],
    payer_bulletins:     ["comptable", "responsable_rh"],
    supprimer_bulletin:  ["comptable", "responsable_rh"],
    gerer_avances:       ["comptable", "responsable_rh"],
  },

  // MODULE RH — séparé des responsabilités de paie
  rh: {
    lire:             ["pca", "directeur", "comptable", "responsable_rh", "auditeur"],
    modifier_dossier: ["pca", "directeur", "responsable_rh"],
    gerer_contrats:   ["pca", "directeur", "responsable_rh"],
    gerer_documents:  ["pca", "directeur", "responsable_rh"],
    demander_conge:   ["pca", "directeur", "comptable", "responsable_rh"],
    valider_conge:    ["pca", "directeur", "responsable_rh"],
    gerer_absences:   ["pca", "directeur", "responsable_rh"],
  },

  // MODULE — ÉQUIPEMENTS & IMMOBILISATIONS
  equipements: {
    lire:              ["pca", "directeur", "comptable", "auditeur"],
    creer:             ["pca", "directeur", "comptable"],
    modifier:          ["pca", "directeur", "comptable"],
    supprimer:         ["pca", "directeur", "comptable"],
    generer_dotations: ["pca", "directeur", "comptable"],
    maintenance:       ["pca", "directeur", "comptable"],
  },

  // MODULE CAMPAGNES
  campagnes: {
    lire:       ["pca", "directeur", "comptable", "magasinier", "responsable_tracabilite", "delegue", "auditeur"],
    creer:      ["pca", "directeur"],
    fermer:     ["pca", "directeur"],
    verifier:   ["pca", "directeur", "comptable"],
    cloturer:   ["pca", "directeur"],
    voir_bilan: ["pca", "directeur", "comptable", "auditeur"],
  },

  // TAUX ET PAIEMENT DES COMMISSIONS DES DÉLÉGUÉS
  commissions_delegues: {
    lire:        ["pca", "directeur", "comptable", "auditeur"],
    gerer_taux:  ["pca", "directeur", "comptable"],
    payer:       ["pca", "directeur", "comptable"],
  },

  // MODULE PARTS SOCIALES
  parts_sociales: {
    lire:               ["pca", "directeur", "comptable", "delegue", "auditeur"],
    enregistrer_versement: ["pca", "directeur", "comptable", "delegue"],
    configurer:         ["pca", "directeur"],
  },

  // MODULE REFUS
  refus: {
    lire:    ["pca", "directeur", "magasinier", "responsable_tracabilite", "auditeur"],
    traiter: ["pca", "directeur", "magasinier", "responsable_tracabilite"],
  },

  // MODULE FOURNISSEURS
  fournisseurs: {
    lire:     ["pca", "directeur", "comptable", "delegue", "responsable_tracabilite", "auditeur"],
    creer:    ["pca", "directeur", "delegue"],
    modifier: ["pca", "directeur", "delegue"],
  },

  // MODULE M07 — COMMUNICATION
  communication: {
    lire_historique:    ["pca", "directeur", "caissier", "delegue", "magasinier", "responsable_tracabilite", "auditeur", "agent_terrain"],
    envoyer_sms:        ["pca", "directeur", "delegue"],
    envoyer_whatsapp:   ["pca", "directeur"],
    configurer_alertes: ["pca", "directeur"],
  },

  // MODULE BUDGET
  budget: {
    voir:     ["pca", "directeur", "comptable", "auditeur"],
    creer:    ["pca", "directeur", "comptable"],
    valider:  ["pca", "directeur"],
    modifier: ["pca", "directeur", "comptable"],
  },

  // MODULE GOUVERNANCE — ASSEMBLÉES GÉNÉRALES
  gouvernance: {
    voir:             ["pca", "directeur", "auditeur"],
    planifier_ag:     ["pca", "directeur"],
    convoquer:        ["pca", "directeur"],
    gerer_seance:     ["pca", "directeur"],
    enregistrer_vote: ["pca", "directeur"],
    generer_pv:       ["pca", "directeur"],
    voir_archives:    ["pca", "directeur", "auditeur"],
  },

  // MODULE SUBVENTIONS / BAILLEURS
  subventions: {
    voir:              ["pca", "directeur", "comptable", "auditeur"],
    creer_subvention:  ["pca", "directeur"],
    enregistrer_fonds: ["pca", "directeur", "comptable"],
    utiliser_fonds:    ["pca", "directeur", "comptable"],
    generer_rapport:   ["pca", "directeur", "comptable"],
  },

  // MODULE DEVISES & CHANGE
  devises: {
    voir_taux:      ["pca", "directeur", "comptable", "auditeur"],
    modifier_taux:  ["pca", "directeur", "comptable"],
    rapport_change: ["pca", "directeur", "comptable", "auditeur"],
  },

  // MODULE EMPRUNTS
  emprunts: {
    voir:        ["pca", "directeur", "comptable", "auditeur"],
    creer:       ["pca", "directeur"],
    rembourser:  ["pca", "directeur", "comptable"],
    supprimer:   ["pca"],
  },

  // MODULE PRIX
  prix: {
    voir:         ["pca", "directeur", "comptable", "responsable_tracabilite", "delegue", "auditeur"],
    saisir_prix:  ["pca", "directeur"],
    diffuser_sms: ["pca", "directeur"],
    voir_analyse: ["pca", "directeur", "comptable", "auditeur"],
    configurer:   ["pca", "directeur"],
  },

  // MODULE M28 — INTRANTS
  intrants: {
    voir:          ["pca", "directeur", "comptable", "delegue", "auditeur", "magasinier"],
    distribuer:    ["pca", "directeur", "delegue"],
    approvisionner:["pca", "directeur", "magasinier"],
    rembourser:    ["pca", "directeur", "delegue", "comptable"],
    rapport:       ["pca", "directeur", "comptable", "auditeur"],
    creer:         ["pca", "directeur", "magasinier"],
    modifier:      ["pca", "directeur", "magasinier"],
  },

  // MODULE PARCELLES & EUDR
  parcelles: {
    voir_carte:       ["pca", "directeur", "responsable_tracabilite", "delegue", "auditeur"],
    creer_parcelle:   ["pca", "directeur", "delegue", "responsable_tracabilite"],
    modifier_parcelle:["pca", "directeur", "delegue", "responsable_tracabilite"],
    verifier_eudr:    ["pca", "directeur", "responsable_tracabilite", "auditeur"],
    exporter_geojson: ["pca", "directeur", "responsable_tracabilite", "auditeur"],
    importer_zones:   ["pca", "directeur"],
  },

  // MODULE DONS
  dons: {
    voir:             ["pca", "directeur", "comptable", "auditeur"],
    creer:            ["pca", "directeur", "comptable"],
    modifier:         ["pca", "directeur"],
    valider:          ["pca", "directeur"],
    annuler:          ["pca", "directeur"],
    generer_pv:       ["pca", "directeur", "comptable"],
    voir_stats:       ["pca", "directeur", "comptable", "auditeur"],
    rapport_ag:       ["pca", "directeur", "comptable"],
    gerer_programmes: ["pca", "directeur"],
  },

  // MODULE RSE — RESPONSABILITÉ SOCIALE DES ENTREPRISES
  rse: {
    voir:                 ["pca", "directeur", "comptable", "auditeur"],
    calculer:             ["pca", "directeur"],
    enregistrer_formation:["pca", "directeur", "responsable_tracabilite"],
    generer_rapport:      ["pca", "directeur", "comptable"],
  },

  // MODULE M15 — PISTE D'AUDIT
  audit: {
    voir_journal:           ["pca", "directeur", "auditeur"],
    voir_stats:             ["pca", "directeur"],
    exporter:               ["pca", "directeur", "auditeur"],
    voir_historique_entite: ["pca", "directeur", "auditeur"],
  },

  // MODULE — CHÈQUES ÉMIS
  cheques: {
    lire:      ["pca", "directeur", "comptable", "caissier", "auditeur"],
    creer:     ["pca", "directeur", "comptable"],
    modifier:  ["pca", "directeur", "comptable"],
    encaisser: ["pca", "directeur", "comptable"],
    rejeter:   ["pca", "directeur", "comptable"],
    annuler:   ["pca", "directeur", "comptable"],
  },

  // MODULE — COMPTES BANCAIRES
  banque: {
    voir:             ["pca", "directeur", "comptable", "caissier", "auditeur"],
    creer:            ["pca", "directeur"],
    enregistrer_mvt:  ["pca", "directeur", "comptable"],
    rapprocher:       ["pca", "directeur", "comptable"],
  },

  // MODULE — COMPTES MOBILES MARCHANDS
  mobile_marchand: {
    voir:            ["pca", "directeur", "comptable", "caissier", "auditeur"],
    creer:           ["pca", "directeur"],
    enregistrer_mvt: ["pca", "directeur", "comptable", "caissier"],
  },

  // MODULE — GESTION DE CAISSE
  caisse: {
    voir:             ["pca", "directeur", "comptable", "caissier", "auditeur", "delegue"],
    ouvrir_session:   ["pca", "directeur", "comptable", "caissier", "delegue"],
    enregistrer_mvt:  ["pca", "directeur", "comptable", "caissier", "delegue"],
    fermer_session:   ["pca", "directeur", "comptable", "caissier", "delegue"],
    creer_caisse:     ["pca", "directeur"],
    voir_alertes:     ["pca", "directeur", "comptable", "caissier", "delegue"],
  },

  // MODULE — RÉCONCILIATION BANCAIRE
  reconciliation: {
    voir:        ["pca", "directeur", "comptable", "auditeur"],
    importer:    ["pca", "directeur", "comptable"],
    reconcilier: ["pca", "directeur", "comptable"],
  },

  // MODULE — INVESTISSEMENTS
  investissements: {
    voir:     ["pca", "directeur", "comptable", "auditeur"],
    creer:    ["pca", "directeur"],
    depenser: ["pca", "directeur", "comptable"],
  },

  // MODULE — SUPPORT
  support: {
    creer_ticket:  ["pca", "directeur", "comptable", "delegue", "responsable_tracabilite"],
    voir_tickets:  ["pca", "directeur", "comptable", "delegue", "responsable_tracabilite"],
  },

  // MODULE — FISCALITÉ
  fiscalite: {
    voir:       ["pca", "directeur", "comptable", "auditeur"],
    generer:    ["pca", "directeur", "comptable"],
    payer:      ["pca", "directeur", "comptable"],
    configurer: ["pca", "directeur"],
  },

  // MODULE — FORMATIONS RSE
  formations_rse: {
    voir:  ["pca", "directeur", "auditeur"],
    creer: ["pca", "directeur"],
  },

  // MODULE — FORMATIONS & RENFORCEMENT DE CAPACITÉS
  formation: {
    voir:                  ["pca", "directeur", "responsable_tracabilite", "auditeur"],
    planifier:             ["pca", "directeur", "responsable_tracabilite"],
    inscrire:              ["pca", "directeur", "responsable_tracabilite"],
    gerer_presences:       ["pca", "directeur", "responsable_tracabilite", "delegue"],
    generer_attestation:   ["pca", "directeur", "responsable_tracabilite"],
    voir_stats:            ["pca", "directeur", "auditeur"],
  },

  // MODULE — EXPÉDITIONS PORT
  expeditions: {
    lire:         ["pca", "directeur", "responsable_tracabilite", "responsable_logistique", "peseur", "auditeur"],
    creer:        ["pca", "directeur", "responsable_tracabilite"],
    modifier:     ["pca", "directeur", "responsable_tracabilite", "peseur"],
    valider:      ["pca", "directeur"],
    litige:       ["pca", "directeur"],
    rapport_eudr: ["pca", "directeur", "responsable_tracabilite", "auditeur"],
  },

  // MODULE CERTIFICATIONS — accès restreint PCA / Directeur / Responsable Traçabilité
  certifications: {
    lire:            ["pca", "directeur", "responsable_tracabilite"],
    creer:           ["pca", "directeur", "responsable_tracabilite"],
    modifier:        ["pca", "directeur", "responsable_tracabilite"],
    supprimer:       ["pca", "directeur"],
    evaluer_membres: ["pca", "directeur", "responsable_tracabilite"],
    creer_audit:     ["pca", "directeur", "responsable_tracabilite"],
    exporter_rapport:["pca", "directeur", "responsable_tracabilite"],
  },

  // MODULE PRIMES & REDISTRIBUTION
  primes: {
    lire:    ["pca", "directeur", "comptable", "auditeur"],
    creer:   ["pca", "directeur", "comptable"],
    modifier:["pca", "directeur", "comptable"],
    valider: ["pca", "directeur"],
    payer:   ["pca", "directeur", "comptable", "caissier"],
  },

  // MODULE — PLANIFICATION DES COLLECTES
  planning_collecte: {
    voir:        ["pca", "directeur", "comptable", "responsable_tracabilite", "auditeur"],
    planifier:   ["pca", "directeur", "responsable_tracabilite"],
    notifier_sms:["pca", "directeur"],
    terminer:    ["pca", "directeur", "responsable_tracabilite", "delegue"],
    gerer_zones: ["pca", "directeur"],
  },

  // MODULE — ENTREPÔTS DÉLÉGUÉS & TRANSFERTS
  // La consultation est ouverte à l'audit, mais les opérations qui modifient
  // le stock ou le transfert restent réservées à la direction.
  entrepots_delegues: {
    lire:   ["pca", "directeur", "responsable_logistique", "auditeur"],
    gerer:  ["pca", "directeur"],
  },

};

// ─── Fonction principale ─────────────────────────────────────────────────────

export function hasPermission(userRole: string, module: string, action: string): boolean {
  const allowed = PERMISSIONS[module]?.[action];
  if (!allowed) return false;
  return allowed.includes(userRole);
}

const COMPTABLE_RESTRICTED_PATHS = [
  "/missions",
  "/lots",
  "/pesee",
  "/stocks",
  "/pesee/bons-reception",
  "/refus",
  "/transport",
  "/expeditions",
  "/parcelles",
  "/planning-collecte",
  "/formations",
  "/formations-rse",
  "/previsions",
  "/communication",
  "/scoring",
  "/gouvernance",
  "/delegues",
  "/certifications",
  "/archives",
];

function isComptableTransportPaymentPath(req: Request): boolean {
  const paths = [
    req.path,
    req.originalUrl?.split("?")[0],
    `${req.baseUrl}${req.path}`,
  ].filter((path): path is string => Boolean(path));

  return paths.some((path) => {
    const normalizedPath = path.replace(/^\/api(?=\/|$)/, "");
    if (req.method === "GET") {
      return normalizedPath === "/expeditions/frais-transport-a-regler";
    }
    if (req.method === "POST") {
      return /^\/expeditions\/[^/]+\/reglement-frais-transport$/.test(normalizedPath);
    }
    return false;
  });
}

function isRestrictedRequestPath(req: Request, prefix: string): boolean {
  const paths = [
    req.path,
    req.originalUrl?.split("?")[0],
    `${req.baseUrl}${req.path}`,
  ].filter((path): path is string => Boolean(path));

  return paths.some((path) =>
    path === prefix ||
    path.endsWith(prefix) ||
    path.includes(`${prefix}/`),
  );
}

/**
 * Bloque l'accès direct du comptable aux modules opérationnels exclus.
 * Cette protection complète la navigation frontend et couvre les routes
 * historiques qui ne déclarent pas encore une permission action par action.
 */
export function denyComptableRestrictedModules(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (
    req.user?.role === "comptable" &&
    COMPTABLE_RESTRICTED_PATHS.some((prefix) => isRestrictedRequestPath(req, prefix))
    && !isComptableTransportPaymentPath(req)
  ) {
    res.status(403).json({
      erreur: "Accès refusé",
      message: "Ce module n'est pas accessible avec le rôle comptable.",
    });
    return;
  }
  next();
}

// ─── Middleware Express réutilisable ─────────────────────────────────────────

export function checkPermission(module: string, action: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const role = req.user?.role ?? "";
    if (!hasPermission(role, module, action)) {
      res.status(403).json({
        erreur: "Accès refusé",
        message: `Votre rôle (${role}) ne permet pas cette action.`,
      });
      return;
    }
    next();
  };
}

export function checkSacheriePermission(action: "mouvement" | "gerer_types" | "ajuster") {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const role = req.user?.role ?? "";
    const cooperativeId = req.user?.cooperativeId;
    if (cooperativeId == null || !await canOperateSacherie(cooperativeId, role)) {
      res.status(403).json({
        erreur: "Accès refusé",
        message: "Ce rôle n'est pas responsable des opérations Sacherie pour cette coopérative.",
      });
      return;
    }
    next();
  };
}
