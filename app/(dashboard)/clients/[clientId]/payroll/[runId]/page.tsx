'use client'
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { mockApi } from "@/lib/mockApi"
import type { PayrollRun, PayItem, User } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/status-badge"
import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/ui/data-table"
import { ColumnDef } from "@tanstack/react-table"

const columns: ColumnDef<PayItem>[] = [
  {
    accessorKey: "employeeName",
    header: "Employé",
  },
  {
    accessorKey: "grossSalary",
    header: "Salaire brut",
    cell: ({ row }) =>
      (row.getValue("grossSalary") as number).toLocaleString("fr-FR", {
        style: "currency",
        currency: "EUR",
      }),
  },
  {
    accessorKey: "netSalary",
    header: "Salaire net",
    cell: ({ row }) =>
      (row.getValue("netSalary") as number).toLocaleString("fr-FR", {
        style: "currency",
        currency: "EUR",
      }),
  },
  {
    accessorKey: "validationStatus",
    header: "Statut",
    cell: ({ row }) => {
      const status = row.getValue("validationStatus") as string;
      const variant = status === "valid" ? "success" : status === "warning" ? "warning" : "error";
      return <StatusBadge variant={variant}>{status}</StatusBadge>;
    },
  },
  {
    accessorKey: "validationMessages",
    header: "Erreurs",
    cell: ({ row }) => {
      const errors = row.getValue("validationMessages") as string[]
      return errors.length > 0 ? (
        <Badge variant="destructive">{errors.length}</Badge>
      ) : (
        <Badge variant="secondary">0</Badge>
      )
    },
  },
]

export default function PayrollRunDetailPage() {
  const params = useParams()
  const runId = params.runId as string
  const [payrollRun, setPayrollRun] = useState<PayrollRun | null>(null)
  const [payItems, setPayItems] = useState<PayItem[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRecalculating, setIsRecalculating] = useState(false)
  const [isApproving, setIsApproving] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    const loadData = async () => {
      try {
        const [runData, itemsData, userData] = await Promise.all([
          mockApi.getPayrollRun(runId),
          mockApi.getPayItems(runId),
          mockApi.getCurrentUser(),
        ])
        setPayrollRun(runData)
        setPayItems(itemsData)
        setCurrentUser(userData)
      } catch (error) {
        console.error("Failed to load payroll run:", error)
      } finally {
        setIsLoading(false)
      }
    }

    if (runId) {
      loadData()
    }
  }, [runId, toast])

  const handleRecalculate = async () => {
    setIsRecalculating(true)
    try {
      await mockApi.recalculateRun(runId)
      const updatedRun = await mockApi.getPayrollRun(runId)
      const updatedItems = await mockApi.getPayItems(runId)
      setPayrollRun(updatedRun)
      setPayItems(updatedItems)
      toast({
        title: "Recalcul terminé",
        description: "La paie a été recalculée avec succès.",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Échec du recalcul de la paie.",
        variant: "destructive",
      })
    } finally {
      setIsRecalculating(false)
    }
  }

  const handleApprove = async () => {
    setIsApproving(true)
    try {
      await mockApi.approveRun(runId)
      const updatedRun = await mockApi.getPayrollRun(runId)
      setPayrollRun(updatedRun)
      toast({
        title: "Paie approuvée",
        description: "La paie a été approuvée avec succès.",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Échec de l'approbation de la paie.",
        variant: "destructive",
      })
    } finally {
      setIsApproving(false)
    }
  }

  const handlePublish = async () => {
    setIsPublishing(true)
    try {
      await mockApi.publishRun(runId)
      const updatedRun = await mockApi.getPayrollRun(runId)
      setPayrollRun(updatedRun)
      toast({
        title: "Paie publiée",
        description: "La paie a été publiée avec succès.",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Échec de la publication de la paie.",
        variant: "destructive",
      })
    } finally {
      setIsPublishing(false)
    }
  }

  const handleExport = async () => {
    try {
      await mockApi.exportPayrollRun(runId)
      toast({
        title: "Export terminé",
        description: "L'export de la paie a été généré avec succès.",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Échec de l'export de la paie.",
        variant: "destructive",
      })
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!payrollRun || !currentUser) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Paie non trouvée</p>
      </div>
    )
  }

  const canEdit = currentUser.role === "super_admin" || currentUser.role === "hr_manager"
  const canApprove = currentUser.role === "super_admin" || currentUser.role === "hr_manager"
  const canPublish = currentUser.role === "super_admin"

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Paie {payrollRun.period}</h1>
          <p className="text-muted-foreground">
            {payrollRun.employeeCount} employés • {payrollRun.status}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {canEdit && payrollRun.status === "draft" && (
            <Button onClick={handleRecalculate} disabled={isRecalculating} variant="outline">
              {isRecalculating ? "Recalcul..." : "Recalculer"}
            </Button>
          )}
          {canApprove && payrollRun.status === "draft" && (
            <Button onClick={handleApprove} disabled={isApproving}>
              {isApproving ? "Approbation..." : "Approuver"}
            </Button>
          )}
          {canPublish && payrollRun.status === "approved" && (
            <Button onClick={handlePublish} disabled={isPublishing}>
              {isPublishing ? "Publication..." : "Publier"}
            </Button>
          )}
          <Button onClick={handleExport} variant="outline">
            Exporter
          </Button>
        </div>
      </div>

      {/* Status and Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">Statut</div>
            <StatusBadge variant={payrollRun.status === "published" ? "success" : payrollRun.status === "approved" ? "warning" : "info"}>
              {payrollRun.status}
            </StatusBadge>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">Employés</div>
            <div className="text-2xl font-bold">{payrollRun.employeeCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">Salaire brut</div>
            <div className="text-2xl font-bold">
              {payrollRun.totalGross?.toLocaleString("fr-FR", {
                style: "currency",
                currency: "EUR",
              })}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-sm text-muted-foreground">Salaire net</div>
            <div className="text-2xl font-bold">
              {payrollRun.totalNet?.toLocaleString("fr-FR", {
                style: "currency",
                currency: "EUR",
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pay Items Table */}
      <Card>
        <CardHeader>
          <CardTitle>Détail des éléments de paie</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={payItems}
            searchKey="employeeName"
            searchPlaceholder="Rechercher un employé..."
          />
        </CardContent>
      </Card>
    </div>
  )
}