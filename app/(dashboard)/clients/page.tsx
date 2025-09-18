"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DataTable } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { mockApi } from "@/lib/mockApi"
import type { Client } from "@/lib/types"
import { PAYROLL_FREQUENCIES } from "@/lib/constants"
import { Plus, Building2, Phone, Mail, Eye } from "lucide-react"
import type { ColumnDef } from "@tanstack/react-table"

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadClients = async () => {
      try {
        const clientData = await mockApi.listClients()
        setClients(clientData)
      } catch (error) {
        console.error("Failed to load clients:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadClients()
  }, [])

  const columns: ColumnDef<Client>[] = [
    {
      accessorKey: "name",
      header: "Entreprise",
      cell: ({ row }) => {
        const client = row.original
        return (
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={client.logo || "/placeholder.svg"} alt={client.name} />
              <AvatarFallback>
                <Building2 className="h-4 w-4" />
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-gray-900 dark:text-white">{client.name}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">CNSS: {client.cnssNumber}</p>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "contact",
      header: "Contact",
      cell: ({ row }) => {
        const client = row.original
        return (
          <div className="space-y-1">
            <div className="flex items-center space-x-2 text-sm">
              <Phone className="h-3 w-3 text-gray-400" />
              <span className="text-gray-600 dark:text-gray-400">{client.phone}</span>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              <Mail className="h-3 w-3 text-gray-400" />
              <span className="text-gray-600 dark:text-gray-400">{client.email}</span>
            </div>
          </div>
        )
      },
    },
    {
      accessorKey: "payrollFrequency",
      header: "Fréquence paie",
      cell: ({ row }) => {
        const frequency = row.getValue("payrollFrequency") as keyof typeof PAYROLL_FREQUENCIES
        return <Badge variant="outline">{PAYROLL_FREQUENCIES[frequency]}</Badge>
      },
    },
    {
      accessorKey: "status",
      header: "Statut",
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        return (
          <StatusBadge variant={status === "active" ? "success" : "neutral"}>
            {status === "active" ? "Actif" : "Inactif"}
          </StatusBadge>
        )
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const client = row.original
        return (
          <div className="flex items-center space-x-2">
            <Link href={`/clients/${client.id}`}>
              <Button variant="ghost" size="sm">
                <Eye className="h-4 w-4 mr-1" />
                Voir
              </Button>
            </Link>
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Clients</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Gérez vos entreprises clientes et leurs paramètres</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Nouveau client
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total clients</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{clients.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <Building2 className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Actifs</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {clients.filter((c) => c.status === "active").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                <Building2 className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Paie mensuelle</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {clients.filter((c) => c.payrollFrequency === "monthly").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <Building2 className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Nouveaux ce mois</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">2</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Clients Table */}
      <Card>
        <CardHeader>
          <CardTitle>Liste des clients</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={clients}
            searchKey="name"
            searchPlaceholder="Rechercher par nom d'entreprise..."
          />
        </CardContent>
      </Card>
    </div>
  )
}
