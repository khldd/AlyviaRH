'use client'
import { useState, useEffect } from "react"
import type React from "react"

import { useRouter } from "next/navigation"
import { mockApi } from "@/lib/mockApi"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import type { User, DocumentType } from "@/lib/types"

export default function NewDocumentRequestPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [formData, setFormData] = useState({
    documentType: "" as DocumentType | "",
    purpose: "",
    notes: "",
    urgency: "normal" as "low" | "normal" | "high",
  })

  useEffect(() => {
    mockApi.getCurrentUser().then(setCurrentUser)
  }, [])

  const documentTypes = [
    { value: "attestation_travail", label: "Attestation d'emploi" },
    { value: "attestation_salaire", label: "Certificat de salaire" },
    { value: "affirmation_cnss", label: "Affirmation CNSS" },
    { value: "simulation_salaire", label: "Simulation de salaire" },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.documentType || !formData.purpose || !currentUser) {
      toast({
        title: "Erreur",
        description: "Veuillez remplir tous les champs obligatoires.",
        variant: "destructive",
      })
      return
    }

    setIsSubmitting(true)
    try {
      await mockApi.createDocumentRequest({
        tenantId: currentUser.tenantId,
        clientId: currentUser.clientId!,
        employeeId: currentUser.id,
        type: formData.documentType as DocumentType,
        parameters: {
          notes: formData.notes,
          urgency: formData.urgency,
        },
        requirements: {
            hasCompanyLogo: true,
            hasCIN: true,
            hasExtraitNaissance: false,
        }
      })
      toast({
        title: "Demande créée",
        description: "Votre demande de document a été soumise avec succès.",
      })
      router.push("/document-requests")
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Échec de la création de la demande.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/document-requests">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Nouvelle demande de document</h1>
          <p className="text-muted-foreground">Demandez un document officiel auprès des ressources humaines</p>
        </div>
      </div>

      {/* Form */}
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Détails de la demande</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="documentType">Type de document *</Label>
              <Select
                value={formData.documentType}
                onValueChange={(value) => setFormData({ ...formData, documentType: value as DocumentType })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionnez un type de document" />
                </SelectTrigger>
                <SelectContent>
                  {documentTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose">Motif de la demande *</Label>
              <Input
                id="purpose"
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                placeholder="Ex: Demande de prêt bancaire, inscription scolaire..."
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="urgency">Urgence</Label>
              <Select
                value={formData.urgency}
                onValueChange={(value: "low" | "normal" | "high") => setFormData({ ...formData, urgency: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Faible</SelectItem>
                  <SelectItem value="normal">Normale</SelectItem>
                  <SelectItem value="high">Élevée</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes complémentaires</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Informations supplémentaires..."
                rows={3}
              />
            </div>

            <div className="flex items-center gap-4 pt-4">
              <Button type="submit" disabled={isSubmitting || !currentUser}>
                {isSubmitting ? "Envoi en cours..." : "Soumettre la demande"}
              </Button>
              <Link href="/document-requests">
                <Button type="button" variant="outline">
                  Annuler
                </Button>
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}