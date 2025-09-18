"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { StatusBadge } from "@/components/ui/status-badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { mockApi } from "@/lib/mockApi"
import type { Employee, Client } from "@/lib/types"
import { ArrowLeft, User, Phone, Mail, Calendar } from "lucide-react"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

const tabs = [
  { id: "profile", label: "Profil", href: "" },
  { id: "dossier", label: "Dossier Permanent", href: "/dossier" },
  { id: "compensation", label: "Rémunération", href: "/compensation" },
  { id: "payslips", label: "Fiches de paie", href: "/payslips" },
  { id: "documents", label: "Documents", href: "/documents" },
]

export default function EmployeeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const params = useParams()
  const pathname = usePathname()
  const employeeId = params.employeeId as string
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [client, setClient] = useState<Client | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadEmployee = async () => {
      try {
        const employeeData = await mockApi.getEmployee(employeeId)
        if (employeeData) {
          setEmployee(employeeData)
          const clientData = await mockApi.getClient(employeeData.clientId)
          setClient(clientData)
        }
      } catch (error) {
        console.error("Failed to load employee:", error)
      } finally {
        setIsLoading(false)
      }
    }

    if (employeeId) {
      loadEmployee()
    }
  }, [employeeId])

  const getCurrentTab = () => {
    const basePath = `/employees/${employeeId}`
    if (pathname === basePath) return "profile"
    if (pathname.includes("/dossier")) return "dossier"
    if (pathname.includes("/compensation")) return "compensation"
    if (pathname.includes("/payslips")) return "payslips"
    if (pathname.includes("/documents")) return "documents"
    return "profile"
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
      </div>
    )
  }

  if (!employee) {
    return (
      <div className="text-center py-12">
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Employé non trouvé</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">L'employé demandé n'existe pas.</p>
        <Link href="/clients">
          <Button className="mt-4">Retour aux clients</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center space-x-2">
        <Link href={`/clients/${employee.clientId}/employees`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-1" />
            {client?.name || "Employés"}
          </Button>
        </Link>
        <span className="text-gray-400">/</span>
        <span className="text-gray-600 dark:text-gray-400">
          {employee.prenom} {employee.nom}
        </span>
      </div>

      {/* Employee Header */}
      <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4">
            <Avatar className="h-20 w-20">
              <AvatarImage src={employee.avatar || "/placeholder.svg"} alt={`${employee.prenom} ${employee.nom}`} />
              <AvatarFallback className="text-lg">
                {employee.prenom[0]}
                {employee.nom[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {employee.prenom} {employee.nom}
                </h1>
                <StatusBadge
                  variant={
                    employee.status === "active" ? "success" : employee.status === "terminated" ? "error" : "neutral"
                  }
                >
                  {employee.status === "active" ? "Actif" : employee.status === "terminated" ? "Terminé" : "Inactif"}
                </StatusBadge>
              </div>
              <div className="mt-2 space-y-1">
                <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center space-x-1">
                    <User className="h-3 w-3" />
                    <span>Matricule: {employee.matriculeCNSS}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span>CIN: {employee.cin}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center space-x-1">
                    <Phone className="h-3 w-3" />
                    <span>{employee.phone}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Mail className="h-3 w-3" />
                    <span>{employee.email}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-3 w-3" />
                    <span>Embauché le {format(new Date(employee.hireDate), "dd MMMM yyyy", { locale: fr })}</span>
                  </div>
                </div>
                {client && (
                  <div className="mt-2">
                    <Badge variant="outline">{client.name}</Badge>
                  </div>
                )}
              </div>
            </div>
          </div>
          <Button>Modifier</Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <Tabs value={getCurrentTab()} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          {tabs.map((tab) => (
            <Link key={tab.id} href={`/employees/${employeeId}${tab.href}`}>
              <TabsTrigger
                value={tab.id}
                className={cn(
                  "w-full",
                  getCurrentTab() === tab.id &&
                    "data-[state=active]:bg-primary data-[state=active]:text-primary-foreground",
                )}
              >
                {tab.label}
              </TabsTrigger>
            </Link>
          ))}
        </TabsList>
      </Tabs>

      {/* Tab Content */}
      <div>{children}</div>
    </div>
  )
}
