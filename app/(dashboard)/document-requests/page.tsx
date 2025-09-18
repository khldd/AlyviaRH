'use client'
import { useEffect, useState } from "react"
import { mockApi } from "@/lib/mockApi"
import type { DocumentRequest, User } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/ui/status-badge"
import { DataTable } from "@/components/ui/data-table"
import { useToast } from "@/hooks/use-toast"
import { Plus, FileText, Clock, CheckCircle, XCircle } from "lucide-react"
import Link from "next/link"
import { ColumnDef } from "@tanstack/react-table"

export default function DocumentRequestsPage() {
  const [requests, setRequests] = useState<DocumentRequest[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()

  const loadData = async () => {
    try {
      if (!currentUser) return;
      const [requestsData] = await Promise.all([mockApi.listDocumentRequests(currentUser.tenantId)])
      setRequests(requestsData)
    } catch (error) {
      console.error("Failed to load document requests:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    mockApi.getCurrentUser().then(setCurrentUser)
  }, [])

  useEffect(() => {
    if(currentUser) loadData()
  }, [currentUser])

  const handleApprove = async (requestId: string) => {
    try {
      await mockApi.approveDocumentRequest(requestId)
      await loadData()
      toast({
        title: "Demande approuvée",
        description: "La demande de document a été approuvée.",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Échec de l'approbation de la demande.",
        variant: "destructive",
      })
    }
  }

  const handleReject = async (requestId: string) => {
    try {
      await mockApi.rejectDocumentRequest(requestId)
      await loadData()
      toast({
        title: "Demande rejetée",
        description: "La demande de document a été rejetée.",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Échec du rejet de la demande.",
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

  const isHRManager = currentUser.role === "super_admin" || currentUser.role === "hr_manager"
  const filteredRequests = isHRManager ? requests : requests.filter((req) => req.employeeId === currentUser.id)

  const stats = {
    total: filteredRequests.length,
    pending: filteredRequests.filter((req) => req.status === "queued" || req.status === "generating").length,
    approved: filteredRequests.filter((req) => req.status === "ready").length,
    rejected: filteredRequests.filter((req) => req.status === "failed").length,
  }

  const columns: ColumnDef<DocumentRequest>[] = [
    {
      accessorKey: "employeeName",
      header: "Employé",
    },
    {
      accessorKey: "type",
      header: "Type de document",
      cell: ({ row }) => {
        const value = row.getValue("type") as string
        const types = {
          attestation_travail: "Attestation d'emploi",
          attestation_salaire: "Certificat de salaire",
          affirmation_cnss: "Affirmation CNSS",
          simulation_salaire: "Simulation de salaire",
        }
        return types[value as keyof typeof types] || value
      },
    },
    {
      accessorKey: "createdAt",
      header: "Date de demande",
      cell: ({ row }) => new Date(row.getValue("createdAt")).toLocaleDateString("fr-FR"),
    },
    {
      accessorKey: "status",
      header: "Statut",
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        const variant = status === "ready" ? "success" : status === "failed" ? "error" : "info"
        return <StatusBadge variant={variant}>{status}</StatusBadge>
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const request = row.original
        return (
          <div className="flex items-center gap-2">
            {isHRManager && (request.status === "queued" || request.status === "generating") && (
              <>
                <Button size="sm" onClick={() => handleApprove(request.id)} className="h-8">
                  Approuver
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleReject(request.id)} className="h-8">
                  Rejeter
                </Button>
              </>
            )}
            {request.status === "ready" && (
              <Button size="sm" variant="outline" className="h-8 bg-transparent">
                Télécharger
              </Button>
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
          <h1 className="text-2xl font-bold">Demandes de documents</h1>
          <p className="text-muted-foreground">Gérez les demandes de documents des employés</p>
        </div>
        <Link href="/document-requests/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle demande
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <div className="text-sm text-muted-foreground">Total</div>
            </div>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-yellow-500" />
              <div className="text-sm text-muted-foreground">En attente</div>
            </div>
            <div className="text-2xl font-bold">{stats.pending}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <div className="text-sm text-muted-foreground">Approuvées</div>
            </div>
            <div className="text-2xl font-bold">{stats.approved}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-500" />
              <div className="text-sm text-muted-foreground">Rejetées</div>
            </div>
            <div className="text-2xl font-bold">{stats.rejected}</div>
          </CardContent>
        </Card>
      </div>

      {/* Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle>Demandes de documents</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            data={filteredRequests}
            columns={columns}
            searchKey="employeeName"
            searchPlaceholder="Rechercher une demande..."
          />
        </CardContent>
      </Card>
    </div>
  )
}