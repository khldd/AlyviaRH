import { z } from "zod"

export const employeeDossierSchema = z.object({
  matriculeCNSS: z.string().min(1, "Matricule CNSS requis"),
  cin: z.string().min(8, "CIN doit contenir au moins 8 caractères"),
  nom: z.string().min(1, "Nom requis"),
  prenom: z.string().min(1, "Prénom requis"),
  dateNaissance: z.date({
    required_error: "Date de naissance requise",
  }),
  situationFamiliale: z.enum(["célibataire", "marié", "divorcé", "veuf", "autre"], {
    required_error: "Situation familiale requise",
  }),
  enfantsACharge: z.number().min(0, "Nombre d'enfants ne peut pas être négatif").max(20, "Nombre d'enfants trop élevé"),
  parentsACharge: z
    .number()
    .min(0, "Nombre de parents ne peut pas être négatif")
    .max(10, "Nombre de parents trop élevé"),
  email: z.string().email("Email invalide"),
  phone: z.string().min(8, "Numéro de téléphone invalide"),
  address: z.string().min(1, "Adresse requise"),
  bankRIB: z.string().min(20, "RIB invalide"),
})

export const documentRequestSchema = z.object({
  type: z.enum([
    "attestation_travail",
    "affirmation_cnss",
    "certificat_revenu",
    "simulation_salaire",
    "attestation_salaire",
  ]),
  employeeId: z.string().min(1, "Employé requis"),
  parameters: z.record(z.any()).optional(),
})

export const payrollImportSchema = z.object({
  file: z.instanceof(File, { message: "Fichier requis" }),
  columnMapping: z.record(z.string()).optional(),
})

export const scanPaieSchema = z.object({
  timeframe: z.enum(["1", "3", "6", "12"]),
  clientId: z.string().optional(),
});

export const compensationSchema = z.object({
  baseSalary: z.number().min(0, "Salaire de base doit être positif"),
  type: z.enum(["salaried", "hourly"]),
  effectiveDate: z.date({
    required_error: "Date d'effet requise",
  }),
})

export const clientSchema = z.object({
  name: z.string().min(1, "Nom de l'entreprise requis"),
  address: z.string().min(1, "Adresse requise"),
  phone: z.string().min(8, "Numéro de téléphone invalide"),
  email: z.string().email("Email invalide"),
  cnssNumber: z.string().min(1, "Numéro CNSS requis"),
  payrollFrequency: z.enum(["monthly", "bi-weekly", "weekly"]),
})

export const CreateInviteSchema = z.object({
  clientId: z.string().uuid(),
  email: z.string().email(),
  role: z.enum(['super_admin', 'hr_manager', 'employee']),
});

export const CompleteInviteSchema = z.object({
  token: z.string().uuid(),
});