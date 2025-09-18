from pathlib import Path

path = Path("lib/mockApi.ts")
text = path.read_text()
old_block = """
  async listScanPaieFindings(jobId: string): Promise<ScanPaieFinding[]> {
    await delay()
    // Mock findings
    return [
      {
        id: "finding-1",
        jobId,
        employeeId: "emp-1",
        category: "net_spike",
        severity: "high",
        month: 12,
        year: 2024,
        explanation: "Augmentation de 35% du salaire net par rapport au mois prAccAcdent",
        value: 18500,
        previousValue: 13700,
        sparklineData: [13700, 13800, 13650, 18500],
      },
      {
        id: "finding-2",
        jobId,
        employeeId: "emp-2",
        category: "tax_drop",
        severity: "medium",
        month: 11,
        year: 2024,
        explanation: "RAcduction significative des impA'ts sans justification",
        value: 1200,
        previousValue: 2800,
        sparklineData: [2800, 2750, 2900, 1200],
      },
    ]
  },

  async getScanPaieAnomalies(jobId?: string): Promise<ScanPaieFinding[]> {
    await delay()
    if (jobId) {
      return this.listScanPaieFindings(jobId)
    }
    // Return all findings across jobs for admin view
    return [
      {
        id: "finding-1",
        jobId: "scan-123",
        employeeId: "emp-1",
        category: "net_spike",
        severity: "high",
        month: 12,
        year: 2024,
        explanation: "Augmentation de 35% du salaire net par rapport au mois prAccAcdent",
        value: 18500,
        previousValue: 13700,
        sparklineData: [13700, 13800, 13650, 18500],
      },
      {
        id: "finding-2",
        jobId: "scan-124",
        employeeId: "emp-2",
        category: "tax_drop",
        severity: "medium",
        month: 11,
        year: 2024,
        explanation: "RAcduction significative des impA'ts sans justification",
        value: 1200,
        previousValue: 2800,
        sparklineData: [2800, 2750, 2900, 1200],
      },
      {
        id: "finding-3",
        jobId: "scan-125",
        employeeId: "emp-3",
        category: "duplicate_bank",
        severity: "high",
        month: 12,
        year: 2024,
        explanation: "RIB identique dActectAc pour plusieurs employAcs",
        value: 0,
        sparklineData: [0, 0, 0, 0],
      },
    ]
  },

  async resolveScanPaieAnomaly(findingId: string, resolution: string): Promise<ScanPaieFinding> {
    await delay(800)
    const findings = await this.getScanPaieAnomalies()
    const finding = findings.find((f) => f.id === findingId)
    if (!finding) throw new Error("Finding not found")

    // In a real app, this would update the finding status
    return {
      ...finding,
      // Add resolution info (would need to extend type in real app)
    }
  },
"""
old_block = old_block.strip("\n").replace("\n", "\r\n")

new_block = """
  async listScanPaieFindings(clientId: string, months = 3): Promise<ScanPaieFinding[]> {
    await delay()
    const clientFindings = scanPaieFindingSeed.filter((finding) => finding.clientId === clientId)
    if (clientFindings.length === 0) {
      return []
    }

    const sorted = [...clientFindings].sort((a, b) => {
      const aDate = new Date(a.period_year, a.period_month - 1)
      const bDate = new Date(b.period_year, b.period_month - 1)
      return bDate.getTime() - aDate.getTime()
    })

    const latest = sorted[0]
    const filtered = sorted.filter((finding) => {
      const monthDistance =
        (latest.period_year - finding.period_year) * 12 + (latest.period_month - finding.period_month)
      return monthDistance <= Math.max(months - 1, 0)
    })

    return filtered.map(({ clientId: _clientId, ...finding }) => finding)
  },

  async getScanPaieAnomalies(clientId: string, months = 3): Promise<ScanPaieFinding[]> {
    await delay()
    return this.listScanPaieFindings(clientId, months)
  },

  async resolveScanPaieAnomaly(findingId: string): Promise<ScanPaieFinding | null> {
    await delay(400)
    const finding = scanPaieFindingSeed.find((f) => f.id === findingId)
    if (!finding) {
      return null
    }
    const { clientId: _clientId, ...rest } = finding
    return rest
  },
"""
new_block = new_block.strip("\n").replace("\n", "\r\n")

if old_block not in text:
    raise SystemExit("Old block not found in mockApi.ts")

text = text.replace(old_block, new_block)
path.write_text(text)
