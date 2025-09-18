"use client"
import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { mockApi } from "@/lib/mockApi"
import { employeeDossierSchema } from "@/lib/zod-schemas"
import type { Employee } from "@/lib/types"
import { FAMILY_SITUATIONS } from "@/lib/constants"
import { useToast } from "@/hooks/use-toast"
import { Save, AlertCircle, CheckCircle, Plus, Minus } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import type { z } from "zod"

type DossierFormData = z.infer<typeof employeeDossierSchema>

export default function EmployeeDossierPage() {
  const params = useParams()
  const employeeId = params.employeeId as string
  const [employee, setEmployee] = useState<Employee | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const { toast } = useToast()

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isDirty },
  } = useForm<DossierFormData>({
    resolver: zodResolver(employeeDossierSchema),
  })

  const watchedEnfants = watch("enfantsACharge", 0)
  const watchedParents = watch("parentsACharge", 0)

  useEffect(() => {
    const loadEmployee = async () => {
      try {
        const employeeData = await mockApi.getEmployee(employeeId)
        if (employeeData) {
          setEmployee(employeeData)
          // Populate form with employee data
          setValue("matriculeCNSS", employeeData.matriculeCNSS)
          setValue("cin", employeeData.cin)
          setValue("nom", employeeData.nom)
          setValue("prenom", employeeData.prenom)
          setValue("dateNaissance", new Date(employeeData.dateNaissance))
          setValue("situationFamiliale", employeeData.situationFamiliale)
          setValue("enfantsACharge", employeeData.enfantsACharge)
          setValue("parentsACharge", employeeData.parentsACharge)
          setValue("email", employeeData.email)
          setValue("phone", employeeData.phone)
          setValue("address", employeeData.address)
          setValue("bankRIB", employeeData.bankRIB)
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
  }, [employeeId, setValue])

  const onSubmit = async (data: DossierFormData) => {
    setIsSaving(true)
    try {
      await mockApi.updateDossier(employeeId, data)
      toast({
        title: "Dossier mis à jour",
        description: "Les informations ont été sauvegardées avec succès.",
      })
      // Reload employee data
      const updatedEmployee = await mockApi.getEmployee(employeeId)
      setEmployee(updatedEmployee)
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de sauvegarder les modifications.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="h-96 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse" />
      </div>
    )
  }

  if (!employee) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Dossier Permanent</h2>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Informations administratives et personnelles de l'employé
          </p>
        </div>
        {employee.lastUpdatedAt && (
          <Badge variant="outline" className="flex items-center space-x-1">
            <CheckCircle className="h-3 w-3" />
            <span>
              Mis à jour le {format(new Date(employee.lastUpdatedAt), "dd/MM/yyyy", { locale: fr })} par{" "}
              {employee.lastUpdatedBy}
            </span>
          </Badge>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Identity Section */}
        <Card>
          <CardHeader>
            <CardTitle>Identité</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="matriculeCNSS">Matricule CNSS *</Label>
                <Input
                  id="matriculeCNSS"
                  {...register("matriculeCNSS")}
                  className={errors.matriculeCNSS ? "border-red-500" : ""}
                />
                {errors.matriculeCNSS && (
                  <p className="text-sm text-red-600 dark:text-red-400">{errors.matriculeCNSS.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="cin">CIN *</Label>
                <Input id="cin" {...register("cin")} className={errors.cin ? "border-red-500" : ""} />
                {errors.cin && <p className="text-sm text-red-600 dark:text-red-400">{errors.cin.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="nom">Nom *</Label>
                <Input id="nom" {...register("nom")} className={errors.nom ? "border-red-500" : ""} />
                {errors.nom && <p className="text-sm text-red-600 dark:text-red-400">{errors.nom.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="prenom">Prénom *</Label>
                <Input id="prenom" {...register("prenom")} className={errors.prenom ? "border-red-500" : ""} />
                {errors.prenom && <p className="text-sm text-red-600 dark:text-red-400">{errors.prenom.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="dateNaissance">Date de naissance *</Label>
                <Input
                  id="dateNaissance"
                  type="date"
                  {...register("dateNaissance", { valueAsDate: true })}
                  className={errors.dateNaissance ? "border-red-500" : ""}
                />
                {errors.dateNaissance && (
                  <p className="text-sm text-red-600 dark:text-red-400">{errors.dateNaissance.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="situationFamiliale">Situation familiale *</Label>
                <Select
                  value={watch("situationFamiliale")}
                  onValueChange={(value) => setValue("situationFamiliale", value as any)}
                >
                  <SelectTrigger className={errors.situationFamiliale ? "border-red-500" : ""}>
                    <SelectValue placeholder="Sélectionner..." />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(FAMILY_SITUATIONS).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.situationFamiliale && (
                  <p className="text-sm text-red-600 dark:text-red-400">{errors.situationFamiliale.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Family Section */}
        <Card>
          <CardHeader>
            <CardTitle>Situation familiale</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Enfants à charge</Label>
                <div className="flex items-center space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setValue("enfantsACharge", Math.max(0, watchedEnfants - 1))}
                    disabled={watchedEnfants <= 0}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <div className="flex-1">
                    <Input
                      type="number"
                      min="0"
                      max="20"
                      {...register("enfantsACharge", { valueAsNumber: true })}
                      className={`text-center ${errors.enfantsACharge ? "border-red-500" : ""}`}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setValue("enfantsACharge", Math.min(20, watchedEnfants + 1))}
                    disabled={watchedEnfants >= 20}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {errors.enfantsACharge && (
                  <p className="text-sm text-red-600 dark:text-red-400">{errors.enfantsACharge.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Parents à charge</Label>
                <div className="flex items-center space-x-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setValue("parentsACharge", Math.max(0, watchedParents - 1))}
                    disabled={watchedParents <= 0}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <div className="flex-1">
                    <Input
                      type="number"
                      min="0"
                      max="10"
                      {...register("parentsACharge", { valueAsNumber: true })}
                      className={`text-center ${errors.parentsACharge ? "border-red-500" : ""}`}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setValue("parentsACharge", Math.min(10, watchedParents + 1))}
                    disabled={watchedParents >= 10}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {errors.parentsACharge && (
                  <p className="text-sm text-red-600 dark:text-red-400">{errors.parentsACharge.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Section */}
        <Card>
          <CardHeader>
            <CardTitle>Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  {...register("email")}
                  className={errors.email ? "border-red-500" : ""}
                />
                {errors.email && <p className="text-sm text-red-600 dark:text-red-400">{errors.email.message}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone *</Label>
                <Input id="phone" {...register("phone")} className={errors.phone ? "border-red-500" : ""} />
                {errors.phone && <p className="text-sm text-red-600 dark:text-red-400">{errors.phone.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Adresse *</Label>
              <Input id="address" {...register("address")} className={errors.address ? "border-red-500" : ""} />
              {errors.address && <p className="text-sm text-red-600 dark:text-red-400">{errors.address.message}</p>}
            </div>
          </CardContent>
        </Card>

        {/* Banking Section */}
        <Card>
          <CardHeader>
            <CardTitle>Informations bancaires</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="bankRIB">RIB *</Label>
              <Input
                id="bankRIB"
                {...register("bankRIB")}
                className={errors.bankRIB ? "border-red-500" : ""}
                placeholder="230540000123456789012345"
              />
              {errors.bankRIB && <p className="text-sm text-red-600 dark:text-red-400">{errors.bankRIB.message}</p>}
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Format: 24 chiffres (code banque + code guichet + numéro de compte + clé)
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex items-center justify-between">
          <div>
            {isDirty && (
              <Alert className="w-fit">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>Vous avez des modifications non sauvegardées.</AlertDescription>
              </Alert>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <Button type="button" variant="outline" disabled={!isDirty}>
              Annuler
            </Button>
            <Button type="submit" disabled={!isDirty || isSaving}>
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? "Sauvegarde..." : "Sauvegarder"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
