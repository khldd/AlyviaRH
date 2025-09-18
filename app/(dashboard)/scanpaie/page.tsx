'use client'
import { useEffect, useState } from "react"
import { mockApi } from "@/lib/mockApi"
import type { ScanPaieAnomaly, User } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/ui/data-table"
import { useToast } from "@/hooks/use-toast"
import { AlertTriangle, CheckCircle, XCircle, Eye, Filter } from "lucide-react"
import { useRouter } from "next/navigation"
import { ColumnDef } from "@tanstack/react-table"

export default function ScanPaiePage() {
  const router = useRouter()
  const [anomalies, setAnomalies] = useState<ScanPaieAnomaly[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedSeverity, setSelectedSeverity] = useState<string>("all")
  const { toast } = useToast()

  const loadData = async () => {
    try {
      const [anomaliesData, userData] = await Promise.all([mockApi.getScanPaieAnomalies(), mockApi.getCurrentUser()])
      setAnomalies(anomaliesData)
      setCurrentUser(userData)
    } catch (error) {
      console.error("Failed to load ScanPaie data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Redirect if not super admin
  useEffect(() => {
    if (currentUser && currentUser.role !== "super_admin") {
      router.push("/dashboard")
    }
  }, [currentUser, router])

  const handleResolve = async (anomalyId: string) => {
    try {
      await mockApi.resolveScanPaieAnomaly(anomalyId, "Resolved")
      await loadData()
      toast({
        title: "Anomalie résolue",
        description: "L'anomalie a été marquée comme résolue.",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Échec de la résolution de l'anomalie.",
        variant: "destructive",
      })
    }
  }

  const handleDismiss = async (anomalyId: string) => {
    try {
      await mockApi.dismissScanPaieAnomaly(anomalyId)
      await loadData()
      toast({
        title: "Anomalie ignorée",
        description: "L'anomalie a été marquée comme ignorée.",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Échec de l'ignorance de l'anomalie.",
        variant: "destructive",
      })
    }
  }

  if (isLoading || !currentUser) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (currentUser.role !== "super_admin") {
    return null
  }

  const filteredAnomalies =
    selectedSeverity === "all" ? anomalies : anomalies.filter((anomaly) => anomaly.severity === selectedSeverity)

  const stats = {
    total: anomalies.length,
    high: anomalies.filter((a) => a.severity === "high").length,
    medium: anomalies.filter((a) => a.severity === "medium").length,
    low: anomalies.filter((a) => a.severity === "low").length,
  }

  const columns: ColumnDef<ScanPaieAnomaly>[] = [
    {
      accessorKey: "employeeName",
      header: "Employé",
    },
    {
      accessorKey: "category",
      header: "Type d'anomalie",
    },
    {
      accessorKey: "severity",
      header: "Sévérité",
      cell: ({ row }) => {
        const severity = row.getValue("severity") as string
        const variant = severity === "high" ? "destructive" : severity === "medium" ? "secondary" : "outline"
        return <Badge variant={variant}>{severity}</Badge>
      },
    },
    {
      accessorKey: "period_month",
      header: "Période",
      cell: ({ row }) => `${row.getValue("period_month")}/${row.original.period_year}`,
    },
    {
      accessorKey: "status",
      header: "Statut",
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        const variant = status === "resolved" ? "success" : "info"
        return <StatusBadge variant={variant}>{status}</StatusBadge>
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const anomaly = row.original
        return (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" className="h-8">
              <Eye className="h-3 w-3" />
            </Button>
            {anomaly.status === "pending" && (
              <>
                <Button size="sm" onClick={() => handleResolve(anomaly.id)} className="h-8">
                  Résoudre
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleDismiss(anomaly.id)} className="h-8">
                  Ignorer
                </Button>
              </>
            )}
          </div>
        )
      },
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">ScanPaie - Détection d'anomalies</h1>
          <p className="text-muted-foreground">Surveillance automatique des anomalies de paie</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Filter className="h-4 w-4 mr-2" />
            Filtres
          </Button>
          <Button>Lancer un scan</Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              <div className="text-sm text-muted-foreground">Total</div>
            </div>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-500" />
              <div className="text-sm text-muted-foreground">Critiques</div>
            </div>
            <div className="text-2xl font-bold">{stats.high}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              <div className="text-sm text-muted-foreground">Avertissements</div>
            </div>
            <div className="text-2xl font-bold">{stats.medium}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <div className="text-sm text-muted-foreground">Faibles</div>
            </div>
            <div className="text-2xl font-bold">{stats.low}</div>
          </CardContent>
        </Card>
      </div>

      {/* Anomalies Table */}
      <Card>
        <CardHeader>
          <CardTitle>Anomalies détectées</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            data={filteredAnomalies}
            columns={columns}
            searchKey="employeeName"
            searchPlaceholder="Rechercher une anomalie..."
          />
        </CardContent>
      </Card>
    </div>
  )
}