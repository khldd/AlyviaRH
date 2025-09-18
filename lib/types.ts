export type UserRole = "super_admin" | "hr_manager" | "employee"

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
  tenantId: string
  clientId?: string // For hr_manager scope
}

export interface Tenant {
  id: string
  name: string
  logo?: string
  createdAt: Date
}

export interface Client {
  id: string
  tenantId: string
  name: string
  logo?: string
  address: string
  phone: string
  email: string
  cnssNumber: string
  payrollFrequency: "monthly" | "bi-weekly" | "weekly"
  status: "active" | "inactive"
  createdAt: Date
}

export interface EmployeeDocument {
  kind: "cin" | "extrait_naissance" | "rib" | "contrat_travail" | "cnss_attestation"
  label: string
  uploadedAt: Date
  verified: boolean
}

export interface EmployeeDossierSummary {
  documents: EmployeeDocument[]
  completeness?: number
  lastReviewedAt?: Date
}

export interface Employee {
  id: string
  clientId: string
  tenantId: string
  matriculeCNSS: string
  cin: string
  nom: string
  prenom: string
  dateNaissance: Date
  situationFamiliale: "célibataire" | "marié" | "divorcé" | "veuf" | "autre"
  enfantsACharge: number
  parentsACharge: number
  email: string
  phone: string
  address: string
  bankRIB: string
  status: "active" | "inactive" | "terminated"
  hireDate: Date
  terminationDate?: Date
  avatar?: string
  lastUpdatedBy: string
  lastUpdatedAt: Date
  dossier?: EmployeeDossierSummary
}

export interface CompensationHistory {
  id: string
  employeeId: string
  baseSalary: number
  type: "salaried" | "hourly"
  effectiveDate: Date
  endDate?: Date
  createdBy: string
  createdAt: Date
}

export interface PayrollRun {
  id: string
  clientId: string
  tenantId: string
  month: number
  year: number
  status: "draft" | "approved" | "published"
  totalGross: number
  totalNet: number
  totalTaxes: number
  totalCNSS: number
  employeeCount: number;
  period: string;
  approvedBy?: string
  approvedAt?: Date
  publishedAt?: Date
  createdBy: string
  createdAt: Date
}

export interface PayItem {
  id: string
  payrollRunId: string
  employeeId: string
  grossSalary: number
  taxes: number
  cnssEmployee: number
  cnssEmployer: number
  otherDeductions: number
  netSalary: number
  notes?: string
  validationStatus: "valid" | "warning" | "error"
  validationMessages: string[]
}

export type DocumentType =
  | "attestation_travail"
  | "affirmation_cnss"
  | "certificat_revenu"
  | "simulation_salaire"
  | "attestation_salaire"

export interface DocumentRequest {
  id: string
  tenantId: string
  clientId: string
  employeeId: string
  type: DocumentType
  status: "draft" | "queued" | "generating" | "ready" | "failed"
  parameters: {
    year?: number
    targetNet?: number
    months?: number
    notes?: string
    urgency?: "low" | "normal" | "high"
  }
  requirements: {
    hasCompanyLogo: boolean
    hasCIN: boolean
    hasExtraitNaissance: boolean
  }
  createdBy: string
  createdAt: Date
  completedAt?: Date
  downloadUrl?: string
}

export interface ScanPaieJob {
  id: string
  tenantId: string
  clientId?: string
  timeframe: 1 | 3 | 6 | 12
  status: "running" | "completed" | "failed"
  totalFindings: number
  highSeverityCount: number
  mediumSeverityCount: number
  lowSeverityCount: number
  createdBy: string
  createdAt: Date
  completedAt?: Date
}

export interface ScanPaieAnomaly {
  id: string
  jobId: string
  employeeId: string
  category: "net_spike" | "duplicate_bank" | "tax_drop" | "rate_change" | "missing_data" | "anomaly"
  severity: "high" | "medium" | "low"
  metric: string
  expected: number
  actual: number
  delta: number
  period_month: number
  period_year: number
  explanation: string
  evidence?: string[]
  status: "pending" | "resolved" | "ignored"
}

export interface AuditLog {
  id: string
  tenantId: string
  userId: string
  userName: string
  action: string
  entityType: string
  entityId: string
  details: Record<string, any>
  timestamp: Date
}

export interface KPICard {
  title: string
  value: string | number
  change?: {
    value: number
    type: "increase" | "decrease"
  }
  icon: string
}

export interface ActivityItem {
  id: string
  type: "import" | "approval" | "document_generation" | "scan_paie"
  description: string
  user: string
  timestamp: Date
  status: "success" | "warning" | "error"
}
