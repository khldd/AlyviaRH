'use client'
import { useEffect, useState } from "react"
import { mockApi } from "@/lib/mockApi"
import type { AuditLog, User } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DataTable } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { Settings, Users, Database, Activity } from "lucide-react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ColumnDef } from "@tanstack/react-table"

const columns: ColumnDef<AuditLog>[] = [
  {
    accessorKey: "timestamp",
    header: "Date/Heure",
    cell: ({ row }) => new Date(row.getValue("timestamp")).toLocaleString("fr-FR"),
  },
  {
    accessorKey: "userName",
    header: "Utilisateur",
  },
  {
    accessorKey: "action",
    header: "Action",
    cell: ({ row }) => {
      const value = row.getValue("action") as string
      const actions = {
        login: "Connexion",
        logout: "Déconnexion",
        create_employee: "Création employé",
        update_employee: "Modification employé",
        delete_employee: "Suppression employé",
        run_payroll: "Exécution paie",
        approve_payroll: "Approbation paie",
        generate_document: "Génération document",
      }
      return actions[value as keyof typeof actions] || value
    },
  },
  {
    accessorKey: "entityType",
    header: "Ressource",
  },
  {
    accessorKey: "tenantName",
    header: "Client",
  },
  {
    accessorKey: "ipAddress",
    header: "Adresse IP",
  },
  {
    accessorKey: "status",
    header: "Statut",
    cell: ({ row }) => {
      const value = row.getValue("status") as string
      return (
        <Badge variant={value === "success" ? "default" : "destructive"}>
          {value === "success" ? "Succès" : "Échec"}
        </Badge>
      )
    },
  },
]

export default function AdminPage() {
  const router = useRouter()
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [logsData, userData] = await Promise.all([mockApi.getAuditLogs(), mockApi.getCurrentUser()])
        setAuditLogs(logsData.logs)
        setCurrentUser(userData)
      } catch (error) {
        console.error("Failed to load admin data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  // Redirect if not super admin
  useEffect(() => {
    if (currentUser && currentUser.role !== "super_admin") {
      router.push("/dashboard")
    }
  }, [currentUser, router])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!currentUser || currentUser.role !== "super_admin") {
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Administration</h1>
        <p className="text-muted-foreground">Gestion système et surveillance</p>
      </div>

      {/* Admin Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/admin/users">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Utilisateurs</h3>
                  <p className="text-sm text-muted-foreground">Gestion des comptes</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/tenants">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Database className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Clients</h3>
                  <p className="text-sm text-muted-foreground">Gestion des tenants</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/admin/settings">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Settings className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Paramètres</h3>
                  <p className="text-sm text-muted-foreground">Configuration système</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/scanpaie">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Activity className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">ScanPaie</h3>
                  <p className="text-sm text-muted-foreground">Détection d'anomalies</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Recent Audit Logs */}
      <Card>
        <CardHeader>
          <CardTitle>Journaux d'audit récents</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={auditLogs}
            searchKey="userName"
            searchPlaceholder="Rechercher par utilisateur..."
          />
        </CardContent>
      </Card>
    </div>
  )
}
