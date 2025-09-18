export const DOCUMENT_TYPES = {
  attestation_travail: "Attestation de travail",
  affirmation_cnss: "Affirmation CNSS",
  certificat_revenu: "Certificat de revenu à la source",
  simulation_salaire: "Simulation de salaire",
  attestation_salaire: "Attestation de salaire",
} as const

export const PAYROLL_FREQUENCIES = {
  monthly: "Mensuel",
  "bi-weekly": "Bi-hebdomadaire",
  weekly: "Hebdomadaire",
} as const

export const FAMILY_SITUATIONS = {
  célibataire: "Célibataire",
  marié: "Marié(e)",
  divorcé: "Divorcé(e)",
  veuf: "Veuf/Veuve",
  autre: "Autre",
} as const

export const USER_ROLES = {
  super_admin: "Super Admin",
  hr_manager: "Gestionnaire RH",
  employee: "Employé",
} as const

export const SCAN_PAIE_CATEGORIES = {
  net_spike: "Pic de salaire net",
  duplicate_bank: "RIB dupliqué",
  tax_drop: "Chute d'impôts",
  rate_change: "Changement de taux",
  missing_data: "Données manquantes",
  anomaly: "Anomalie",
} as const

export const REQUIRED_IMPORT_COLUMNS = [
  "CIN",
  "Nom",
  "Prénom",
  "DateNaissance",
  "Mois",
  "Annee",
  "SalaireBase",
  "NetAPayer",
] as const

export const OPTIONAL_IMPORT_COLUMNS = ["CNSS", "EnfantsACharge", "ParentsACharge", "RIB"] as const
