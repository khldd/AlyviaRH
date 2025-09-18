import type {
  Tenant,
  Client,
  Employee,
  EmployeeDossierSummary,
  PayrollRun,
  PayItem,
  DocumentRequest,
  DocumentType,
  ScanPaieJob,
  ScanPaieAnomaly,
  AuditLog,
  KPICard,
  ActivityItem,
  CompensationHistory,
  User,
} from "./types"
import seedData from "../data/seed.json"

// Simulate API latency
const delay = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms))

// Mock current user - in real app this would come from auth
let currentUser: User = seedData.users[0] as User

// Helper to convert string dates to Date objects
function convertDates<T>(obj: any): T {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => convertDates(item)) as any;
  }

  const newObj = { ...obj };
  for (const key in newObj) {
    if (typeof newObj[key] === 'string') {
      if (key.endsWith('At') || key.endsWith('Date')) {
        const date = new Date(newObj[key]);
        if (!isNaN(date.getTime())) {
          newObj[key] = date;
        }
      }
    } else if (typeof newObj[key] === 'object') {
      newObj[key] = convertDates(newObj[key]);
    }
  }
  return newObj as T;
}

const employeeDossiers: Record<string, EmployeeDossierSummary> = convertDates(seedData.employeeDossiers)
const compensationHistory: CompensationHistory[] = seedData.compensationHistory;
const scanPaieJobs: ScanPaieJob[] = seedData.scanPaieJobs;

type CreateDocumentRequestInput = {
  tenantId: string
  clientId: string
  employeeId: string
  type: DocumentType
  parameters: DocumentRequest["parameters"]
  requirements: DocumentRequest["requirements"]
}

export const mockApi = {
  // Auth & User Management
  async getCurrentUser(): Promise<User> {
    await delay(200)
    return currentUser
  },

  async setCurrentUser(user: User): Promise<void> {
    await delay(100)
    currentUser = user
  },

  // Tenants
  async listTenants(): Promise<Tenant[]> {
    await delay()
    return convertDates<Tenant[]>(seedData.tenants)
  },

  // Clients
  async listClients(tenantId?: string): Promise<Client[]> {
    await delay()
    let clients = convertDates<Client[]>(seedData.clients)
    if (tenantId) {
      clients = clients.filter((c) => c.tenantId === tenantId)
    }
    return clients
  },

  async getClient(clientId: string): Promise<Client | null> {
    await delay()
    const client = convertDates<Client[]>(seedData.clients).find((c) => c.id === clientId)
    return client || null
  },

  async clientHasLogo(clientId: string): Promise<boolean> {
    await delay(150)
    const client = seedData.clients.find((c) => c.id === clientId)
    return Boolean(client?.logo)
  },

  async updateClient(clientId: string, updates: Partial<Client>): Promise<Client> {
    await delay()
    const client = await this.getClient(clientId)
    if (!client) throw new Error("Client not found")
    return { ...client, ...updates }
  },

  // Employees
  async listEmployeesByClient(clientId: string): Promise<Employee[]> {
    await delay()
    return convertDates<Employee[]>(seedData.employees)
      .filter((e) => e.clientId === clientId)
  },

  async getEmployee(employeeId: string): Promise<Employee | null> {
    await delay()
    const employee = convertDates<Employee[]>(seedData.employees).find((e) => e.id === employeeId)
    if (!employee) {
      return null
    }
    return employee
  },

  async updateEmployee(employeeId: string, updates: Partial<Employee>): Promise<Employee> {
    await delay()
    const employee = await this.getEmployee(employeeId)
    if (!employee) throw new Error("Employee not found")
    return {
      ...employee,
      ...updates,
      lastUpdatedBy: currentUser.id,
      lastUpdatedAt: new Date(),
    }
  },

  async updateDossier(employeeId: string, dossierData: any): Promise<Employee> {
    await delay(800) // Longer delay for form submission
    return this.updateEmployee(employeeId, dossierData)
  },

  // Compensation
  async getCompensationHistory(employeeId: string): Promise<CompensationHistory[]> {
    await delay()
    return convertDates<CompensationHistory[]>(compensationHistory.filter(c => c.employeeId === employeeId))
  },

  // Payroll Runs
  async listPayrollRuns(clientId: string): Promise<PayrollRun[]> {
    await delay()
    return convertDates<PayrollRun[]>(seedData.payrollRuns).filter((r) => r.clientId === clientId)
  },

  async getPayrollRun(runId: string): Promise<PayrollRun | null> {
    await delay()
    const run = convertDates<PayrollRun[]>(seedData.payrollRuns).find((r) => r.id === runId)
    return run || null
  },

  async getPayItems(runId: string): Promise<PayItem[]> {
    await delay()
    return convertDates<PayItem[]>(seedData.payItems).filter(pi => pi.payrollRunId === runId)
  },

  async recalculateRun(runId: string): Promise<PayrollRun> {
    await delay(1500)
    const run = await this.getPayrollRun(runId)
    if (!run) throw new Error("Payroll run not found")
    return run
  },

  async approveRun(runId: string): Promise<PayrollRun> {
    await delay(800)
    const run = await this.getPayrollRun(runId)
    if (!run) throw new Error("Payroll run not found")
    return {
      ...run,
      status: "approved",
      approvedBy: currentUser.id,
      approvedAt: new Date(),
    }
  },

  async publishRun(runId: string): Promise<PayrollRun> {
    await delay(1000)
    const run = await this.getPayrollRun(runId)
    if (!run) throw new Error("Payroll run not found")
    return {
      ...run,
      status: "published",
      publishedAt: new Date(),
    }
  },

  async exportPayrollRun(runId: string): Promise<void> {
    await delay(1000)
    console.log(`Exporting payroll run ${runId}`)
  },

  // Document Requests
  async listDocumentRequests(tenantId: string): Promise<DocumentRequest[]> {
    await delay()
    return convertDates<DocumentRequest[]>(seedData.documentRequests).filter(dr => dr.tenantId === tenantId)
  },

  async createDocumentRequest(payload: CreateDocumentRequestInput): Promise<DocumentRequest> {
    await delay(600)
    const newRequest = {
      ...payload,
      id: `doc-${Date.now()}`,
      status: "draft" as const,
      createdAt: new Date(),
      createdBy: currentUser.id,
    }
    return newRequest;
  },

  async queueDocumentRequest(requestId: string): Promise<DocumentRequest> {
    await delay(400)
    const request = await this.getDocumentRequest(requestId)
    if (!request) throw new Error("Document request not found")
    return { ...request, status: "queued" }
  },

  async getDocumentRequest(requestId: string): Promise<DocumentRequest | null> {
    await delay()
    const requests = await this.listDocumentRequests(currentUser.tenantId)
    return requests.find((r) => r.id === requestId) || null
  },

  async approveDocumentRequest(requestId: string): Promise<DocumentRequest> {
    await delay(600)
    const request = await this.getDocumentRequest(requestId)
    if (!request) throw new Error("Document request not found")
    return {
      ...request,
      status: "ready",
      completedAt: new Date(),
      downloadUrl: "#",
    }
  },
  async rejectDocumentRequest(requestId: string): Promise<DocumentRequest> {
    await delay(600)
    const request = await this.getDocumentRequest(requestId)
    if (!request) throw new Error("Document request not found")
    return { ...request, status: "failed" }
  },

  // ScanPaie
  async startScanPaie(params: { timeframe: 1 | 3 | 6 | 12; clientId?: string }): Promise<ScanPaieJob> {
    await delay(800)
    return {
      id: `scan-${Date.now()}`,
      tenantId: currentUser.tenantId,
      clientId: params.clientId,
      timeframe: params.timeframe,
      status: "running",
      totalFindings: 0,
      highSeverityCount: 0,
      mediumSeverityCount: 0,
      lowSeverityCount: 0,
      createdBy: currentUser.id,
      createdAt: new Date(),
    }
  },

  async getScanPaieJob(jobId: string): Promise<ScanPaieJob | null> {
    await delay()
    return convertDates<ScanPaieJob>(scanPaieJobs.find(j => j.id === jobId) || null)
  },

  async listScanPaieFindings(jobId: string): Promise<ScanPaieAnomaly[]> {
    await delay()
    return convertDates<ScanPaieAnomaly[]>(seedData.scanPaieFindings).filter(f => f.jobId === jobId)
  },

  async getScanPaieAnomalies(jobId?: string): Promise<ScanPaieAnomaly[]> {
    await delay()
    if (jobId) {
      return this.listScanPaieFindings(jobId)
    }
    return convertDates<ScanPaieAnomaly[]>(seedData.scanPaieFindings)
  },

  async resolveScanPaieAnomaly(findingId: string, resolution: string): Promise<ScanPaieAnomaly> {
    await delay(800)
    const findings = await this.getScanPaieAnomalies()
    const finding = findings.find((f) => f.id === findingId)
    if (!finding) throw new Error("Finding not found")
    return { ...finding, status: "resolved" }
  },

  async dismissScanPaieAnomaly(findingId: string): Promise<ScanPaieAnomaly> {
    await delay(800)
    const findings = await this.getScanPaieAnomalies()
    const finding = findings.find((f) => f.id === findingId)
    if (!finding) throw new Error("Finding not found")
    return { ...finding, status: "ignored" }
  },

  // Dashboard KPIs
  async getDashboardKPIs(): Promise<KPICard[]> {
    await delay()
    return seedData.kpis as KPICard[]
  },

  // Recent Activity
  async getRecentActivity(): Promise<ActivityItem[]> {
    await delay()
    return convertDates<ActivityItem[]>(seedData.activityItems)
  },

  // Audit Logs
  async getAuditLogs(page = 1, limit = 20): Promise<{ logs: AuditLog[]; total: number }> {
    await delay()
    const logs = convertDates<AuditLog[]>(seedData.auditLogs)
    return {
      logs: logs.slice((page - 1) * limit, page * limit),
      total: logs.length,
    }
  },
}
