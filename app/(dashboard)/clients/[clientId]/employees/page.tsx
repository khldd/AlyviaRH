"use client"
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DataTable } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { mockApi } from "@/lib/mockApi"
import type { Employee } from "@/lib/types"
import { FAMILY_SITUATIONS } from "@/lib/constants"
import { Plus, User, Eye, FileText, CreditCard } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

export default function ClientEmployeesPage() {
  const params = useParams()
  const clientId = params.clientId as string
  const [employees, setEmployees] = useState<Employee[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadEmployees = async () => {
      try {
        const employeeData = await mockApi.listEmployeesByClient(clientId)
        setEmployees(employeeData)
      } catch (error) {
        console.error("Failed to load employees:", error)
      } finally {
        setIsLoading(false)
      }
    }

    if (clientId) {
      loadEmployees()
    }
  }, [clientId])

  const columns: ColumnDef<Employee>[] = [
    {
      accessorKey: "name",
      header: "Employé",
      cell: ({ row }) => {
        const employee = row.original
        return (
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={employee.avatar || "/placeholder.svg"} alt={`${employee.prenom} ${employee.nom}`} />
              <AvatarFallback>
                <User className="h-4 w-4" />
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-gray-900 dark:text-white">
                {employee.prenom} {employee.nom}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">Matricule: {employee.matriculeCNSS}</p>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "cin",
      header: "CIN",
      cell: ({ row }) => {
        const cin = row.getValue("cin") as string
        return <span className="font-mono text-sm">{cin}</span>
      },
    },
    {
      accessorKey: "situationFamiliale",
      header: "Situation",
      cell: ({ row }) => {
        const situation = row.getValue("situationFamiliale") as keyof typeof FAMILY_SITUATIONS
        return <Badge variant="outline">{FAMILY_SITUATIONS[situation]}</Badge>
      },
    },
    {
      accessorKey: "hireDate",
      header: "Date d'embauche",
      cell: ({ row }) => {
        const date = row.getValue("hireDate") as Date
        return <span className="text-sm">{format(new Date(date), "dd/MM/yyyy", { locale: fr })}</span>
      },
    },
    {
      accessorKey: "status",
      header: "Statut",
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        const variant = status === "active" ? "success" : status === "terminated" ? "error" : "neutral"
        const label = status === "active" ? "Actif" : status === "terminated" ? "Terminé" : "Inactif"
        return <StatusBadge variant={variant}>{label}</StatusBadge>
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const employee = row.original
        return (
          <div className="flex items-center space-x-2">
            <Link href={`/employees/${employee.id}`}>
              <Button variant="ghost" size="sm">
                <Eye className="h-4 w-4 mr-1" />
                Voir
              </Button>
            </Link>
            <Button variant="ghost" size="sm">
              <FileText className="h-4 w-4 mr-1" />
              Dossier
            </Button>
            <Button variant="ghost" size="sm">
              <CreditCard className="h-4 w-4 mr-1" />
              Fiches
            </Button>
          </div>
        )
      },
    },
  ]

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
      </div>
    )
  }

  const activeEmployees = employees.filter((e) => e.status === "active").length
  const terminatedEmployees = employees.filter((e) => e.status === "terminated").length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Employés</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Gérez les employés de cette entreprise</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Nouvel employé
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <User className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total employés</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{employees.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <User className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Actifs</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{activeEmployees}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg">
                <User className="h-4 w-4 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Terminés</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{terminatedEmployees}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                <User className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Nouveaux ce mois</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">1</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Employees Table */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des employés</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable columns={columns} data={employees} searchKey="nom" searchPlaceholder="Rechercher par nom..." />
        </CardContent>
      </Card>
    </div>
  )
}
