"use client"
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/ui/data-table"
import { mockApi } from "@/lib/mockApi"
import type { Employee, CompensationHistory } from "@/lib/types"
import { Plus, TrendingUp, DollarSign, Calendar } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import type { ColumnDef } from "@tanstack/react-table"

export default function EmployeeCompensationPage() {
  const params = useParams()
  const employeeId = params.employeeId as string
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [compensationHistory, setCompensationHistory] = useState<CompensationHistory[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [employeeData, compensationData] = await Promise.all([
          mockApi.getEmployee(employeeId),
          mockApi.getCompensationHistory(employeeId),
        ])
        setEmployee(employeeData)
        setCompensationHistory(compensationData)
      } catch (error) {
        console.error("Failed to load compensation data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    if (employeeId) {
      loadData()
    }
  }, [employeeId])

  const columns: ColumnDef<CompensationHistory>[] = [
    {
      accessorKey: "effectiveDate",
      header: "Date d'effet",
      cell: ({ row }) => {
        const date = row.getValue("effectiveDate") as Date
        return <span className="text-sm">{format(new Date(date), "dd/MM/yyyy", { locale: fr })}</span>
      },
    },
    {
      accessorKey: "baseSalary",
      header: "Salaire de base",
      cell: ({ row }) => {
        const salary = row.getValue("baseSalary") as number
        return <span className="font-medium">{salary.toLocaleString()} DH</span>
      },
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => {
        const type = row.getValue("type") as string
        return <Badge variant="outline">{type === "salaried" ? "Salaire fixe" : "Salaire horaire"}</Badge>
      },
    },
    {
      accessorKey: "endDate",
      header: "Date de fin",
      cell: ({ row }) => {
        const endDate = row.getValue("endDate") as Date | undefined
        return endDate ? (
          <span className="text-sm">{format(new Date(endDate), "dd/MM/yyyy", { locale: fr })}</span>
        ) : (
          <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200">
            En cours
          </Badge>
        )
      },
    },
    {
      accessorKey: "createdBy",
      header: "Créé par",
      cell: ({ row }) => {
        const createdBy = row.getValue("createdBy") as string
        return <span className="text-sm text-gray-600 dark:text-gray-400">{createdBy}</span>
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

  const currentCompensation = compensationHistory.find((c) => !c.endDate)
  const totalIncrease =
    compensationHistory.length > 1
      ? compensationHistory[0].baseSalary - compensationHistory[compensationHistory.length - 1].baseSalary
      : 0

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Rémunération</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Historique et gestion de la rémunération de l'employé</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Nouvel ajustement
        </Button>
      </div>

      {/* Current Compensation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
                <DollarSign className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Salaire actuel</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {currentCompensation ? `${currentCompensation.baseSalary.toLocaleString()} DH` : "N/A"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <TrendingUp className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Augmentation totale</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {totalIncrease > 0 ? `+${totalIncrease.toLocaleString()} DH` : "0 DH"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
                <Calendar className="h-4 w-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Dernière révision</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  {currentCompensation
                    ? format(new Date(currentCompensation.effectiveDate), "MMM yyyy", { locale: fr })
                    : "N/A"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Compensation Details */}
      {currentCompensation && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5" />
              <span>Rémunération actuelle</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Salaire de base</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {currentCompensation.baseSalary.toLocaleString()} DH
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Type</p>
                <Badge variant="outline" className="mt-1">
                  {currentCompensation.type === "salaried" ? "Salaire fixe" : "Salaire horaire"}
                </Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Date d'effet</p>
                <p className="text-sm text-gray-900 dark:text-white">
                  {format(new Date(currentCompensation.effectiveDate), "dd MMMM yyyy", { locale: fr })}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Statut</p>
                <Badge
                  variant="secondary"
                  className="bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200 mt-1"
                >
                  En cours
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Compensation History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Historique des rémunérations</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={compensationHistory}
            searchKey="effectiveDate"
            searchPlaceholder="Rechercher par date..."
          />
        </CardContent>
      </Card>
    </div>
  )
}
