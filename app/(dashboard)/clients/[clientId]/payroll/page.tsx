"use client"
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DataTable } from "@/components/ui/data-table"
import { StatusBadge } from "@/components/ui/status-badge"
import { mockApi } from "@/lib/mockApi"
import type { PayrollRun } from "@/lib/types"
import { Plus, Upload, Eye, Download, Calculator, CheckCircle, Send } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import type { ColumnDef } from "@tanstack/react-table"

export default function ClientPayrollPage() {
  const params = useParams()
  const clientId = params.clientId as string
  const [payrollRuns, setPayrollRuns] = useState<PayrollRun[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadPayrollRuns = async () => {
      try {
        const payrollData = await mockApi.listPayrollRuns(clientId)
        setPayrollRuns(payrollData)
      } catch (error) {
        console.error("Failed to load payroll runs:", error)
      } finally {
        setIsLoading(false)
      }
    }

    if (clientId) {
      loadPayrollRuns()
    }
  }, [clientId])

  const columns: ColumnDef<PayrollRun>[] = [
    {
      accessorKey: "period",
      header: "Période",
      cell: ({ row }) => {
        const run = row.original
        const monthNames = [
          "Janvier",
          "Février",
          "Mars",
          "Avril",
          "Mai",
          "Juin",
          "Juillet",
          "Août",
          "Septembre",
          "Octobre",
          "Novembre",
          "Décembre",
        ]
        return (
          <div>
            <p className="font-medium text-gray-900 dark:text-white">
              {monthNames[run.month - 1]} {run.year}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Créé le {format(new Date(run.createdAt), "dd/MM/yyyy", { locale: fr })}
            </p>
          </div>
        )
      },
    },
    {
      accessorKey: "totalGross",
      header: "Total brut",
      cell: ({ row }) => {
        const total = row.getValue("totalGross") as number
        return <span className="font-medium">{total.toLocaleString()} DH</span>
      },
    },
    {
      accessorKey: "totalNet",
      header: "Total net",
      cell: ({ row }) => {
        const total = row.getValue("totalNet") as number
        return <span className="font-bold text-green-600 dark:text-green-400">{total.toLocaleString()} DH</span>
      },
    },
    {
      accessorKey: "status",
      header: "Statut",
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        const variants = {
          draft: "neutral" as const,
          approved: "info" as const,
          published: "success" as const,
        }
        const labels = {
          draft: "Brouillon",
          approved: "Approuvé",
          published: "Publié",
        }
        return (
          <StatusBadge variant={variants[status as keyof typeof variants]}>
            {labels[status as keyof typeof labels]}
          </StatusBadge>
        )
      },
    },
    {
      accessorKey: "approvedBy",
      header: "Approuvé par",
      cell: ({ row }) => {
        const approvedBy = row.getValue("approvedBy") as string | undefined
        const approvedAt = row.original.approvedAt
        return approvedBy && approvedAt ? (
          <div>
            <p className="text-sm text-gray-900 dark:text-white">{approvedBy}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {format(new Date(approvedAt), "dd/MM/yyyy", { locale: fr })}
            </p>
          </div>
        ) : (
          <span className="text-sm text-gray-400">-</span>
        )
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const run = row.original
        return (
          <div className="flex items-center space-x-2">
            <Link href={`/clients/${clientId}/payroll/${run.id}`}>
              <Button variant="ghost" size="sm">
                <Eye className="h-4 w-4 mr-1" />
                Voir
              </Button>
            </Link>
            {run.status === "published" && (
              <Button variant="ghost" size="sm">
                <Download className="h-4 w-4 mr-1" />
                Export
              </Button>
            )}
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

  const draftRuns = payrollRuns.filter((r) => r.status === "draft").length
  const approvedRuns = payrollRuns.filter((r) => r.status === "approved").length
  const publishedRuns = payrollRuns.filter((r) => r.status === "published").length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Paie</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Gestion des paies et imports de matrices</p>
        </div>
        <div className="flex items-center space-x-3">
          <Link href={`/clients/${clientId}/payroll/import`}>
            <Button variant="outline">
              <Upload className="h-4 w-4 mr-2" />
              Import matrice
            </Button>
          </Link>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Nouvelle paie
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <Calculator className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total paies</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{payrollRuns.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                <Calculator className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Brouillons</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{draftRuns}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <CheckCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Approuvées</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{approvedRuns}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <Send className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Publiées</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{publishedRuns}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payroll Runs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Historique des paies</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={payrollRuns}
            searchKey="period"
            searchPlaceholder="Rechercher par période..."
          />
        </CardContent>
      </Card>
    </div>
  )
}
