// Copie côté client de la matrice des permissions RBAC.
// Source de vérité : artifacts/api-server/src/middlewares/permissions.ts
// Le backend reste l'autorité finale — ce fichier ne sert qu'à l'UI.

export const PERMISSIONS: Record<string, Record<string, string[]>> = {

  users: {
    lire:                ["pca", "directeur", "responsable_tracabilite"],
    creer:               ["pca", "directeur", "responsable_tracabilite"],
    modifier:            ["pca", "directeur", "responsable_tracabilite"],
    supprimer:           ["pca", "directeur"],
    activer:             ["pca", "directeur"],
    creer_agent_terrain: ["pca", "directeur", "responsable_tracabilite"],
  },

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

  tracabilite: {
    lire:             ["pca", "directeur", "responsable_tracabilite", "auditeur"],
    creer_lot:        ["pca", "directeur", "responsable_tracabilite"],
    modifier_lot:     ["pca", "directeur", "responsable_tracabilite"],
    supprimer_lot:    ["pca", "directeur"],
    scanner_qr:       ["pca", "directeur", "responsable_tracabilite", "delegue"],
    exporter_eudr:    ["pca", "directeur", "responsable_tracabilite", "auditeur"],
  },

  stocks: {
    lire:               ["pca", "directeur", "magasinier", "responsable_tracabilite", "responsable_logistique", "auditeur"],
    entree:             ["pca", "directeur"],
    sortie:             ["pca", "directeur"],
    creer_entrepot:     ["pca", "directeur"],
    modifier_entrepot:  ["pca", "directeur"],
    supprimer_entrepot: ["pca"],
    voir_alertes:       ["pca", "directeur", "magasinier", "responsable_tracabilite", "responsable_logistique"],
  },

  bons_reception: {
    lire:    ["pca", "directeur", "magasinier", "auditeur"],
    creer:   ["pca", "directeur", "magasinier"],
    annuler: ["pca", "directeur", "magasinier"],
  },

  logistique: {
    lire: ["pca", "directeur", "magasinier", "responsable_logistique", "auditeur"],
  },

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
    // Les livraisons sont créées exclusivement par les parcours de pesée
    // dédiés (terrain/session), jamais depuis la page Livraisons.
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

  cheques: {
    lire:      ["pca", "directeur", "comptable", "caissier", "auditeur"],
    creer:     ["pca", "directeur", "comptable"],
    modifier:  ["pca", "directeur", "comptable"],
    encaisser: ["pca", "directeur", "comptable"],
    rejeter:   ["pca", "directeur", "comptable"],
    annuler:   ["pca", "directeur", "comptable"],
  },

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
    lire:                     ["pca", "directeur", "comptable", "auditeur"],
    enregistrer_encaissement: ["pca", "directeur", "comptable"],
    modifier:                 ["pca", "directeur"],
  },

  comptabilite: {
    lire:                     ["pca", "directeur", "comptable", "auditeur"],
    saisir_ecriture_manuelle: ["pca", "directeur", "comptable"],
    modifier_ecriture:        ["pca", "directeur"],
    supprimer_ecriture:       ["pca"],
    cloture_exercice:         ["pca", "directeur"],
    voir_grand_livre:         ["pca", "directeur", "comptable", "auditeur"],
    voir_balance:             ["pca", "directeur", "comptable", "auditeur"],
    voir_bilan:               ["pca", "directeur", "comptable", "auditeur"],
    voir_compte_resultat:     ["pca", "directeur", "comptable", "auditeur"],
    voir_config:              ["pca", "directeur", "comptable"],
    modifier_config:          ["pca", "directeur", "comptable"],
    voir_ecritures_attente:   ["pca", "directeur", "comptable"],
    valider_ecriture:         ["pca", "directeur", "comptable"],
    rejeter_ecriture:         ["pca", "directeur", "comptable"],
    valider_tout:             ["pca", "directeur", "comptable"],
    // Plan comptable personnalisé
    voir_plan:                ["pca", "directeur", "comptable", "auditeur"],
    ajouter_compte:           ["pca", "directeur", "comptable"],
    modifier_compte:          ["pca", "directeur", "comptable"],
    desactiver_compte:        ["pca", "directeur"],
    // Paramètres comptes modules
    voir_params:              ["pca", "directeur", "comptable", "auditeur"],
    modifier_params:          ["pca", "directeur", "comptable"],
    reset_ohada:              ["pca", "directeur"],
    // Corrections d'écritures
    corriger:                 ["pca", "directeur", "comptable"],
    voir_historique_corrections: ["pca", "directeur", "comptable", "auditeur"],
    voir_anomalies_ia:           ["comptable"],
    importer_balance:           ["pca", "directeur", "comptable"],
    valider_reprise_balance:    ["pca", "directeur", "comptable"],
  },

  reporting: {
    voir_dashboard:             ["pca", "directeur", "comptable", "caissier", "magasinier", "responsable_tracabilite", "auditeur"],
    generer_recu:               ["pca", "directeur", "comptable", "caissier", "delegue", "magasinier"],
    generer_rapport_mensuel:    ["pca", "directeur", "comptable"],
    generer_bilan_campagne:     ["pca", "directeur", "comptable"],
    voir_etats_financiers:      ["pca", "directeur", "comptable", "auditeur"],
    generer_fiche_membre:       ["pca", "directeur", "delegue"],
    exporter_donnees_bailleurs: ["pca", "directeur", "auditeur"],
    generer_rapport_ia:         ["pca", "directeur", "comptable", "auditeur"],
  },

  communication: {
    lire_historique:    ["pca", "directeur", "caissier", "delegue", "magasinier", "responsable_tracabilite", "auditeur", "agent_terrain"],
    envoyer_sms:        ["pca", "directeur", "delegue"],
    envoyer_whatsapp:   ["pca", "directeur"],
    configurer_alertes: ["pca", "directeur"],
  },

  budget: {
    voir:     ["pca", "directeur", "comptable", "auditeur"],
    creer:    ["pca", "directeur", "comptable"],
    valider:  ["pca", "directeur"],
    modifier: ["pca", "directeur", "comptable"],
  },

  subventions: {
    voir:              ["pca", "directeur", "comptable", "auditeur"],
    creer_subvention:  ["pca", "directeur"],
    enregistrer_fonds: ["pca", "directeur", "comptable"],
    utiliser_fonds:    ["pca", "directeur", "comptable"],
    generer_rapport:   ["pca", "directeur", "comptable"],
  },

  gouvernance: {
    voir:             ["pca", "directeur", "auditeur"],
    planifier_ag:     ["pca", "directeur"],
    convoquer:        ["pca", "directeur"],
    gerer_seance:     ["pca", "directeur"],
    enregistrer_vote: ["pca", "directeur"],
    generer_pv:       ["pca", "directeur"],
    voir_archives:    ["pca", "directeur", "auditeur"],
  },

  prix: {
    voir:         ["pca", "directeur", "comptable", "responsable_tracabilite", "delegue", "auditeur"],
    saisir_prix:  ["pca", "directeur"],
    diffuser_sms: ["pca", "directeur"],
    voir_analyse: ["pca", "directeur", "comptable", "auditeur"],
    configurer:   ["pca", "directeur"],
  },

  devises: {
    voir_taux:      ["pca", "directeur", "comptable", "auditeur"],
    modifier_taux:  ["pca", "directeur", "comptable"],
    rapport_change: ["pca", "directeur", "comptable", "auditeur"],
  },

  parts_sociales: {
    lire:                 ["pca", "directeur", "comptable", "delegue", "auditeur"],
    enregistrer_versement:["pca", "directeur", "comptable", "delegue"],
    configurer:           ["pca", "directeur"],
  },

  emprunts: {
    voir:       ["pca", "directeur", "comptable", "auditeur"],
    creer:      ["pca", "directeur"],
    rembourser: ["pca", "directeur", "comptable"],
    supprimer:  ["pca"],
  },

  intrants: {
    voir:           ["pca", "directeur", "comptable", "delegue", "auditeur", "magasinier"],
    distribuer:     ["pca", "directeur", "delegue"],
    approvisionner: ["pca", "directeur", "magasinier"],
    rembourser:     ["pca", "directeur", "delegue", "comptable"],
    rapport:        ["pca", "directeur", "comptable", "auditeur"],
    creer:          ["pca", "directeur", "magasinier"],
    modifier:       ["pca", "directeur", "magasinier"],
  },

  parcelles: {
    voir_carte:        ["pca", "directeur", "responsable_tracabilite", "delegue", "auditeur"],
    creer_parcelle:    ["pca", "directeur", "delegue", "responsable_tracabilite"],
    modifier_parcelle: ["pca", "directeur", "delegue", "responsable_tracabilite"],
    verifier_eudr:     ["pca", "directeur", "responsable_tracabilite", "auditeur"],
    exporter_geojson:  ["pca", "directeur", "responsable_tracabilite", "auditeur"],
    importer_zones:    ["pca", "directeur"],
  },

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

  rse: {
    voir:                  ["pca", "directeur", "comptable", "auditeur"],
    calculer:              ["pca", "directeur"],
    enregistrer_formation: ["pca", "directeur", "responsable_tracabilite"],
    generer_rapport:      ["pca", "directeur", "comptable"],
  },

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

  rh: {
    lire:             ["pca", "directeur", "comptable", "responsable_rh", "auditeur"],
    modifier_dossier: ["pca", "directeur", "responsable_rh"],
    gerer_contrats:   ["pca", "directeur", "responsable_rh"],
    gerer_documents:  ["pca", "directeur", "responsable_rh"],
    demander_conge:   ["pca", "directeur", "comptable", "responsable_rh"],
    valider_conge:    ["pca", "directeur", "responsable_rh"],
    gerer_absences:   ["pca", "directeur", "responsable_rh"],
  },

  sacherie: {
    lire:        ["pca", "directeur", "magasinier", "responsable_tracabilite", "responsable_logistique", "auditeur", "sacherie"],
    gerer_types: ["pca", "directeur", "magasinier", "sacherie"],
    mouvement:   ["pca", "directeur", "magasinier", "sacherie"],
    ajuster:     ["pca", "directeur", "magasinier", "sacherie"],
  },

  equipements: {
    lire:              ["pca", "directeur", "comptable", "auditeur"],
    creer:             ["pca", "directeur", "comptable"],
    modifier:          ["pca", "directeur", "comptable"],
    supprimer:         ["pca", "directeur", "comptable"],
    generer_dotations: ["pca", "directeur", "comptable"],
    maintenance:       ["pca", "directeur", "comptable"],
  },

  refus: {
    lire:    ["pca", "directeur", "magasinier", "responsable_tracabilite", "auditeur"],
    traiter: ["pca", "directeur", "magasinier", "responsable_tracabilite"],
  },

  missions: {
    lire:                ["pca", "directeur", "responsable_tracabilite", "agent_terrain"],
    creer:               ["pca", "directeur", "responsable_tracabilite"],
    modifier:            ["pca", "directeur", "responsable_tracabilite"],
    supprimer:           ["pca", "directeur", "responsable_tracabilite"],
    valider:             ["pca", "directeur", "responsable_tracabilite"],
    executer:            ["agent_terrain"],
    creer_agent_terrain: ["pca", "directeur", "responsable_tracabilite"],
  },

  fournisseurs: {
    lire:     ["pca", "directeur", "comptable", "delegue", "responsable_tracabilite", "auditeur"],
    creer:    ["pca", "directeur", "delegue"],
    modifier: ["pca", "directeur", "delegue"],
  },

  audit: {
    voir_journal:           ["pca", "directeur", "auditeur"],
    voir_stats:             ["pca", "directeur"],
    exporter:               ["pca", "directeur", "auditeur"],
    voir_historique_entite: ["pca", "directeur", "auditeur"],
  },

  formation: {
    voir:                ["pca", "directeur", "responsable_tracabilite", "auditeur"],
    planifier:           ["pca", "directeur", "responsable_tracabilite"],
    inscrire:            ["pca", "directeur", "responsable_tracabilite"],
    gerer_presences:     ["pca", "directeur", "responsable_tracabilite", "delegue"],
    generer_attestation: ["pca", "directeur", "responsable_tracabilite"],
    voir_stats:          ["pca", "directeur", "auditeur"],
  },

  expeditions: {
    lire:         ["pca", "directeur", "responsable_tracabilite", "responsable_logistique", "peseur", "auditeur"],
    creer:        ["pca", "directeur", "responsable_tracabilite"],
    modifier:     ["pca", "directeur", "responsable_tracabilite", "peseur"],
    valider:      ["pca", "directeur"],
    litige:       ["pca", "directeur"],
    rapport_eudr: ["pca", "directeur", "responsable_tracabilite", "auditeur"],
  },

  formations_rse: {
    voir:  ["pca", "directeur", "auditeur"],
    creer: ["pca", "directeur"],
  },

  certifications: {
    lire:              ["pca", "directeur", "responsable_tracabilite"],
    creer:             ["pca", "directeur", "responsable_tracabilite"],
    modifier:          ["pca", "directeur", "responsable_tracabilite"],
    supprimer:         ["pca", "directeur"],
    evaluer_membres:   ["pca", "directeur", "responsable_tracabilite"],
    creer_audit:       ["pca", "directeur", "responsable_tracabilite"],
    exporter_rapport:  ["pca", "directeur", "responsable_tracabilite"],
  },

  primes: {
    lire:    ["pca", "directeur", "comptable", "auditeur"],
    creer:   ["pca", "directeur", "comptable"],
    modifier:["pca", "directeur", "comptable"],
    valider: ["pca", "directeur"],
    payer:   ["pca", "directeur", "comptable", "caissier"],
  },

  campagnes: {
    lire:       ["pca", "directeur", "comptable", "magasinier", "responsable_tracabilite", "delegue", "auditeur"],
    creer:      ["pca", "directeur"],
    fermer:     ["pca", "directeur"],
    verifier:   ["pca", "directeur", "comptable"],
    cloturer:   ["pca", "directeur"],
    voir_bilan: ["pca", "directeur", "comptable", "auditeur"],
  },

  commissions_delegues: {
    lire:       ["pca", "directeur", "comptable", "auditeur"],
    gerer_taux: ["pca", "directeur", "comptable"],
    payer:      ["pca", "directeur", "comptable"],
  },

  banque: {
    voir:            ["pca", "directeur", "comptable", "caissier", "auditeur"],
    creer:           ["pca", "directeur"],
    enregistrer_mvt: ["pca", "directeur", "comptable"],
    rapprocher:      ["pca", "directeur", "comptable"],
  },

  mobile_marchand: {
    voir:            ["pca", "directeur", "comptable", "caissier", "auditeur"],
    creer:           ["pca", "directeur"],
    enregistrer_mvt: ["pca", "directeur", "comptable", "caissier"],
  },

  caisse: {
    voir:            ["pca", "directeur", "comptable", "caissier", "auditeur", "delegue"],
    ouvrir_session:  ["pca", "directeur", "comptable", "caissier", "delegue"],
    enregistrer_mvt: ["pca", "directeur", "comptable", "caissier", "delegue"],
    fermer_session:  ["pca", "directeur", "comptable", "caissier", "delegue"],
    creer_caisse:    ["pca", "directeur"],
    voir_alertes:    ["pca", "directeur", "comptable", "caissier", "delegue"],
  },

  reconciliation: {
    voir:        ["pca", "directeur", "comptable", "auditeur"],
    importer:    ["pca", "directeur", "comptable"],
    reconcilier: ["pca", "directeur", "comptable"],
  },

  investissements: {
    voir:     ["pca", "directeur", "comptable", "auditeur"],
    creer:    ["pca", "directeur"],
    depenser: ["pca", "directeur", "comptable"],
  },

  support: {
    creer_ticket: ["pca", "directeur", "comptable", "delegue", "responsable_tracabilite"],
    voir_tickets: ["pca", "directeur", "comptable", "delegue", "responsable_tracabilite"],
  },

  fiscalite: {
    voir:       ["pca", "directeur", "comptable", "auditeur"],
    generer:    ["pca", "directeur", "comptable"],
    payer:      ["pca", "directeur", "comptable"],
    configurer: ["pca", "directeur"],
  },

  planning_collecte: {
    voir:         ["pca", "directeur", "comptable", "responsable_tracabilite", "auditeur"],
    planifier:    ["pca", "directeur", "responsable_tracabilite"],
    notifier_sms: ["pca", "directeur"],
    terminer:     ["pca", "directeur", "responsable_tracabilite", "delegue"],
    gerer_zones:  ["pca", "directeur"],
  },

  entrepots_delegues: {
    lire:  ["pca", "directeur", "responsable_logistique", "auditeur"],
    gerer: ["pca", "directeur"],
  },
};
