"use client"
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { mockApi } from "@/lib/mockApi"
import type { Employee } from "@/lib/types"
import { FAMILY_SITUATIONS } from "@/lib/constants"
import { User, Phone, Mail, MapPin, Calendar, CreditCard, Users, Heart } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

export default function EmployeeProfilePage() {
  const params = useParams()
  const employeeId = params.employeeId as string
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadEmployee = async () => {
      try {
        const employeeData = await mockApi.getEmployee(employeeId)
        setEmployee(employeeData)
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

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
        ))}
      </div>
    )
  }

  if (!employee) return null

  const maskedRIB = employee.bankRIB.replace(/(.{4})(.*)(.{4})/, "$1****$3")

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>Informations personnelles</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Prénom</p>
                <p className="text-sm text-gray-900 dark:text-white">{employee.prenom}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Nom</p>
                <p className="text-sm text-gray-900 dark:text-white">{employee.nom}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">CIN</p>
                <p className="text-sm text-gray-900 dark:text-white font-mono">{employee.cin}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Date de naissance</p>
                <p className="text-sm text-gray-900 dark:text-white">
                  {format(new Date(employee.dateNaissance), "dd MMMM yyyy", { locale: fr })}
                </p>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Situation familiale</p>
              <Badge variant="outline" className="mt-1">
                {FAMILY_SITUATIONS[employee.situationFamiliale]}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Phone className="h-5 w-5" />
              <span>Contact</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Téléphone</p>
              <div className="flex items-center space-x-2 mt-1">
                <Phone className="h-4 w-4 text-gray-400" />
                <p className="text-sm text-gray-900 dark:text-white">{employee.phone}</p>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Email</p>
              <div className="flex items-center space-x-2 mt-1">
                <Mail className="h-4 w-4 text-gray-400" />
                <p className="text-sm text-gray-900 dark:text-white">{employee.email}</p>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Adresse</p>
              <div className="flex items-center space-x-2 mt-1">
                <MapPin className="h-4 w-4 text-gray-400" />
                <p className="text-sm text-gray-900 dark:text-white">{employee.address}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Family Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Heart className="h-5 w-5" />
              <span>Situation familiale</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Enfants à charge</p>
                <div className="flex items-center space-x-2 mt-1">
                  <Users className="h-4 w-4 text-gray-400" />
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{employee.enfantsACharge}</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Parents à charge</p>
                <div className="flex items-center space-x-2 mt-1">
                  <Users className="h-4 w-4 text-gray-400" />
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{employee.parentsACharge}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Banking Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CreditCard className="h-5 w-5" />
              <span>Informations bancaires</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">RIB</p>
              <div className="flex items-center space-x-2 mt-1">
                <CreditCard className="h-4 w-4 text-gray-400" />
                <p className="text-sm text-gray-900 dark:text-white font-mono">{maskedRIB}</p>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Les informations bancaires sont masquées pour la sécurité
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Employment History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Historique d'emploi</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-lg">
                <Calendar className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900 dark:text-white">Date d'embauche</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {format(new Date(employee.hireDate), "dd MMMM yyyy", { locale: fr })}
                </p>
              </div>
              <Badge
                variant="secondary"
                className="bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200"
              >
                {employee.status === "active" ? "En cours" : "Terminé"}
              </Badge>
            </div>

            {employee.terminationDate && (
              <div className="flex items-center space-x-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg">
                  <Calendar className="h-4 w-4 text-red-600 dark:text-red-400" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white">Date de fin</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {format(new Date(employee.terminationDate), "dd MMMM yyyy", { locale: fr })}
                  </p>
                </div>
                <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200">
                  Terminé
                </Badge>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Last Updated */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <span>
              Dernière mise à jour le {format(new Date(employee.lastUpdatedAt), "dd MMMM yyyy à HH:mm", { locale: fr })}
            </span>
            <span>par {employee.lastUpdatedBy}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
