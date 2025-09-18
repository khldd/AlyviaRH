"use client"
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/ui/data-table"
import { mockApi } from "@/lib/mockApi"
import type { Employee } from "@/lib/types"
import { Download, FileText, Eye } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import type { ColumnDef } from "@tanstack/react-table"

interface Payslip {
  id: string
  month: number
  year: number
  grossSalary: number
  netSalary: number
  taxes: number
  cnss: number
  status: "generated" | "sent" | "downloaded"
  generatedAt: Date
}

export default function EmployeePayslipsPage() {
  const params = useParams()
  const employeeId = params.employeeId as string
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [payslips, setPayslips] = useState<Payslip[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const employeeData = await mockApi.getEmployee(employeeId)
        setEmployee(employeeData)

        // Mock payslips data
        const mockPayslips: Payslip[] = [
          {
            id: "payslip-1",
            month: 12,
            year: 2024,
            grossSalary: 18000,
            netSalary: 13500,
            taxes: 2700,
            cnss: 1800,
            status: "downloaded",
            generatedAt: new Date("2024-12-31"),
          },
          {
            id: "payslip-2",
            month: 11,
            year: 2024,
            grossSalary: 18000,
            netSalary: 13500,
            taxes: 2700,
            cnss: 1800,
            status: "sent",
            generatedAt: new Date("2024-11-30"),
          },
          {
            id: "payslip-3",
            month: 10,
            year: 2024,
            grossSalary: 15000,
            netSalary: 11250,
            taxes: 2250,
            cnss: 1500,
            status: "generated",
            generatedAt: new Date("2024-10-31"),
          },
        ]
        setPayslips(mockPayslips)
      } catch (error) {
        console.error("Failed to load payslips data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    if (employeeId) {
      loadData()
    }
  }, [employeeId])

  const columns: ColumnDef<Payslip>[] = [
    {
      accessorKey: "period",
      header: "Période",
      cell: ({ row }) => {
        const payslip = row.original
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
              {monthNames[payslip.month - 1]} {payslip.year}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Généré le {format(new Date(payslip.generatedAt), "dd/MM/yyyy", { locale: fr })}
            </p>
          </div>
        )
      },
    },
    {
      accessorKey: "grossSalary",
      header: "Salaire brut",
      cell: ({ row }) => {
        const gross = row.getValue("grossSalary") as number
        return <span className="font-medium">{gross.toLocaleString()} DH</span>
      },
    },
    {
      accessorKey: "netSalary",
      header: "Salaire net",
      cell: ({ row }) => {
        const net = row.getValue("netSalary") as number
        return <span className="font-bold text-green-600 dark:text-green-400">{net.toLocaleString()} DH</span>
      },
    },
    {
      accessorKey: "taxes",
      header: "Impôts",
      cell: ({ row }) => {
        const taxes = row.getValue("taxes") as number
        return <span className="text-red-600 dark:text-red-400">{taxes.toLocaleString()} DH</span>
      },
    },
    {
      accessorKey: "cnss",
      header: "CNSS",
      cell: ({ row }) => {
        const cnss = row.getValue("cnss") as number
        return <span className="text-blue-600 dark:text-blue-400">{cnss.toLocaleString()} DH</span>
      },
    },
    {
      accessorKey: "status",
      header: "Statut",
      cell: ({ row }) => {
        const status = row.getValue("status") as string
        const variants = {
          generated: "neutral" as const,
          sent: "info" as const,
          downloaded: "success" as const,
        }
        const labels = {
          generated: "Généré",
          sent: "Envoyé",
          downloaded: "Téléchargé",
        }
        return (
          <Badge className="status-badge" variant="secondary">
            {labels[status as keyof typeof labels]}
          </Badge>
        )
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const payslip = row.original
        return (
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm">
              <Eye className="h-4 w-4 mr-1" />
              Voir
            </Button>
            <Button variant="ghost" size="sm">
              <Download className="h-4 w-4 mr-1" />
              PDF
            </Button>
          </div>
        )
      },
    },
  ]

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
          ))}
        </div>
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
      </div>
    )
  }

  if (!employee) return null

  const totalGross = payslips.reduce((sum, p) => sum + p.grossSalary, 0)
  const totalNet = payslips.reduce((sum, p) => sum + p.netSalary, 0)
  const averageNet = payslips.length > 0 ? totalNet / payslips.length : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Fiches de paie</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Historique des fiches de paie de l'employé</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total fiches</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{payslips.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <FileText className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Net moyen</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{averageNet.toLocaleString()} DH</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <FileText className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total net YTD</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{totalNet.toLocaleString()} DH</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payslips Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <FileText className="h-5 w-5" />
            <span>Historique des fiches de paie</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={payslips}
            searchKey="period"
            searchPlaceholder="Rechercher par période..."
          />
        </CardContent>
      </Card>
    </div>
  )
}
