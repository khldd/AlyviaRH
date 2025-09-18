"use client"
import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { WizardStep } from "@/components/payroll/wizard-step"
import { FileUpload } from "@/components/payroll/file-upload"
import { DataTable } from "@/components/ui/data-table"
import { REQUIRED_IMPORT_COLUMNS, OPTIONAL_IMPORT_COLUMNS } from "@/lib/constants"
import { ArrowLeft, ArrowRight, CheckCircle, AlertTriangle, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { ColumnDef } from "@tanstack/react-table"

interface ImportStep {
  step: number
  status: "pending" | "current" | "completed" | "error"
}

interface ValidationResult {
  row: number
  employee: string
  field: string
  message: string
  severity: "error" | "warning"
}

interface PreviewData {
  CIN: string
  Nom: string
  Prénom: string
  SalaireBase: number
  NetAPayer: number
  [key: string]: any
}

export default function PayrollImportPage() {
  const params = useParams()
  const router = useRouter()
  const clientId = params.clientId as string
  const { toast } = useToast()

  const [currentStep, setCurrentStep] = useState(1)
  const [selectedFile, setSelectedFile] = useState<File>()
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadError, setUploadError] = useState<string>()
  const [detectedColumns, setDetectedColumns] = useState<string[]>([])
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({})
  const [previewData, setPreviewData] = useState<PreviewData[]>([])
  const [validationResults, setValidationResults] = useState<ValidationResult[]>([])
  const [isValidating, setIsValidating] = useState(false)
  const [isCommitting, setIsCommitting] = useState(false)

  const steps: ImportStep[] = [
    { step: 1, status: currentStep === 1 ? "current" : currentStep > 1 ? "completed" : "pending" },
    { step: 2, status: currentStep === 2 ? "current" : currentStep > 2 ? "completed" : "pending" },
    { step: 3, status: currentStep === 3 ? "current" : currentStep > 3 ? "completed" : "pending" },
    { step: 4, status: currentStep === 4 ? "current" : "pending" },
  ]

  const handleFileSelect = async (file: File) => {
    setSelectedFile(file)
    setUploadError(undefined)
    setIsUploading(true)
    setUploadProgress(0)

    // Simulate file analysis
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          setIsUploading(false)
          // Mock detected columns
          setDetectedColumns([
            "CIN",
            "Nom",
            "Prénom",
            "DateNaissance",
            "Mois",
            "Annee",
            "SalaireBase",
            "NetAPayer",
            "CNSS",
            "EnfantsACharge",
          ])
          // Auto-map detected columns
          const autoMapping: Record<string, string> = {}
          REQUIRED_IMPORT_COLUMNS.forEach((col) => {
            autoMapping[col] = col
          })
          OPTIONAL_IMPORT_COLUMNS.forEach((col) => {
            if (["CNSS", "EnfantsACharge"].includes(col)) {
              autoMapping[col] = col
            }
          })
          setColumnMapping(autoMapping)
          return 100
        }
        return prev + 10
      })
    }, 200)
  }

  const handleFileRemove = () => {
    setSelectedFile(undefined)
    setDetectedColumns([])
    setColumnMapping({})
    setUploadError(undefined)
  }

  const handleNextStep = async () => {
    if (currentStep === 1 && selectedFile) {
      setCurrentStep(2)
    } else if (currentStep === 2) {
      // Validate mapping
      const missingRequired = REQUIRED_IMPORT_COLUMNS.filter((col) => !columnMapping[col])
      if (missingRequired.length > 0) {
        setUploadError(`Colonnes requises manquantes: ${missingRequired.join(", ")}`)
        return
      }
      setCurrentStep(3)
      await validateData()
    } else if (currentStep === 3) {
      setCurrentStep(4)
      await commitImport()
    }
  }

  const validateData = async () => {
    setIsValidating(true)
    // Simulate validation
    setTimeout(() => {
      const mockPreview: PreviewData[] = [
        {
          CIN: "AB123456",
          Nom: "Martin",
          Prénom: "Jean",
          SalaireBase: 18000,
          NetAPayer: 13500,
          CNSS: "TC001",
          EnfantsACharge: 2,
        },
        {
          CIN: "CD789012",
          Nom: "Alami",
          Prénom: "Fatima",
          SalaireBase: 15000,
          NetAPayer: 11250,
          CNSS: "TC002",
          EnfantsACharge: 0,
        },
      ]
      setPreviewData(mockPreview)

      const mockValidation: ValidationResult[] = [
        {
          row: 2,
          employee: "Fatima Alami",
          field: "SalaireBase",
          message: "Salaire inférieur au SMIG",
          severity: "warning",
        },
      ]
      setValidationResults(mockValidation)
      setIsValidating(false)
    }, 1500)
  }

  const commitImport = async () => {
    setIsCommitting(true)
    // Simulate commit
    setTimeout(() => {
      setIsCommitting(false)
      toast({
        title: "Import réussi",
        description: "La matrice de paie a été importée avec succès.",
      })
      router.push(`/clients/${clientId}/payroll`)
    }, 2000)
  }

  const previewColumns: ColumnDef<PreviewData>[] = [
    {
      accessorKey: "CIN",
      header: "CIN",
      cell: ({ row }) => <span className="font-mono text-sm">{row.getValue("CIN")}</span>,
    },
    {
      accessorKey: "Nom",
      header: "Nom",
      cell: ({ row }) => (
        <span className="font-medium">
          {row.getValue("Prénom")} {row.getValue("Nom")}
        </span>
      ),
    },
    {
      accessorKey: "SalaireBase",
      header: "Salaire Base",
      cell: ({ row }) => {
        const salary = row.getValue("SalaireBase") as number
        return <span>{salary.toLocaleString()} DH</span>
      },
    },
    {
      accessorKey: "NetAPayer",
      header: "Net à payer",
      cell: ({ row }) => {
        const net = row.getValue("NetAPayer") as number
        return <span className="font-medium text-green-600">{net.toLocaleString()} DH</span>
      },
    },
  ]

  const validationColumns: ColumnDef<ValidationResult>[] = [
    {
      accessorKey: "severity",
      header: "Type",
      cell: ({ row }) => {
        const severity = row.getValue("severity") as string
        return severity === "error" ? (
          <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200">
            <X className="h-3 w-3 mr-1" />
            Erreur
          </Badge>
        ) : (
          <Badge
            variant="secondary"
            className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200"
          >
            <AlertTriangle className="h-3 w-3 mr-1" />
            Attention
          </Badge>
        )
      },
    },
    {
      accessorKey: "employee",
      header: "Employé",
      cell: ({ row }) => <span className="font-medium">{row.getValue("employee")}</span>,
    },
    {
      accessorKey: "field",
      header: "Champ",
      cell: ({ row }) => <span className="font-mono text-sm">{row.getValue("field")}</span>,
    },
    {
      accessorKey: "message",
      header: "Message",
      cell: ({ row }) => <span className="text-sm">{row.getValue("message")}</span>,
    },
  ]

  const errorCount = validationResults.filter((r) => r.severity === "error").length
  const warningCount = validationResults.filter((r) => r.severity === "warning").length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Retour
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Import matrice de paie</h1>
          <p className="text-gray-600 dark:text-gray-400">Assistant d'import de fichier Excel</p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {steps.map((step) => (
          <div key={step.step} className="flex items-center space-x-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step.status === "completed"
                  ? "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200"
                  : step.status === "current"
                    ? "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200"
                    : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
              }`}
            >
              {step.status === "completed" ? <CheckCircle className="h-4 w-4" /> : step.step}
            </div>
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Étape {step.step}</span>
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="space-y-6">
        {/* Step 1: File Upload */}
        {currentStep === 1 && (
          <WizardStep
            step={1}
            title="Sélection du fichier"
            description="Choisissez votre fichier Excel contenant la matrice de paie"
            status="current"
          >
            <FileUpload
              onFileSelect={handleFileSelect}
              onFileRemove={handleFileRemove}
              selectedFile={selectedFile}
              isUploading={isUploading}
              uploadProgress={uploadProgress}
              error={uploadError}
            />
          </WizardStep>
        )}

        {/* Step 2: Column Mapping */}
        {currentStep === 2 && (
          <WizardStep
            step={2}
            title="Mappage des colonnes"
            description="Vérifiez et ajustez la correspondance des colonnes"
            status="current"
          >
            <div className="space-y-6">
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Vérifiez que les colonnes détectées correspondent aux champs requis. Les colonnes en rouge sont
                  obligatoires.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">Colonnes requises</h4>
                  <div className="space-y-3">
                    {REQUIRED_IMPORT_COLUMNS.map((column) => (
                      <div key={column} className="flex items-center space-x-3">
                        <span className="text-sm font-medium text-red-600 dark:text-red-400 w-24">{column}</span>
                        <Select
                          value={columnMapping[column] || ""}
                          onValueChange={(value) => setColumnMapping((prev) => ({ ...prev, [column]: value }))}
                        >
                          <SelectTrigger className="flex-1">
                            <SelectValue placeholder="Sélectionner..." />
                          </SelectTrigger>
                          <SelectContent>
                            {detectedColumns.map((col) => (
                              <SelectItem key={col} value={col}>
                                {col}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">Colonnes optionnelles</h4>
                  <div className="space-y-3">
                    {OPTIONAL_IMPORT_COLUMNS.map((column) => (
                      <div key={column} className="flex items-center space-x-3">
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400 w-24">{column}</span>
                        <Select
                          value={columnMapping[column] || ""}
                          onValueChange={(value) => setColumnMapping((prev) => ({ ...prev, [column]: value }))}
                        >
                          <SelectTrigger className="flex-1">
                            <SelectValue placeholder="Ignorer" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="">Ignorer</SelectItem>
                            {detectedColumns.map((col) => (
                              <SelectItem key={col} value={col}>
                                {col}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </WizardStep>
        )}

        {/* Step 3: Validation */}
        {currentStep === 3 && (
          <WizardStep
            step={3}
            title="Validation des données"
            description="Vérification de la cohérence et de la validité des données"
            status="current"
          >
            <div className="space-y-6">
              {isValidating ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Validation en cours...</p>
                </div>
              ) : (
                <>
                  {/* Validation Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Lignes valides</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">
                              {previewData.length - errorCount}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-2">
                          <AlertTriangle className="h-4 w-4 text-yellow-600" />
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Avertissements</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">{warningCount}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-2">
                          <X className="h-4 w-4 text-red-600" />
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Erreurs</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">{errorCount}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Preview Data */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Aperçu des données ({previewData.length} lignes)</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <DataTable columns={previewColumns} data={previewData} />
                    </CardContent>
                  </Card>

                  {/* Validation Results */}
                  {validationResults.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle>Résultats de validation</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <DataTable columns={validationColumns} data={validationResults} />
                      </CardContent>
                    </Card>
                  )}
                </>
              )}
            </div>
          </WizardStep>
        )}

        {/* Step 4: Commit */}
        {currentStep === 4 && (
          <WizardStep step={4} title="Finalisation" description="Création du brouillon de paie" status="current">
            <div className="text-center py-8">
              {isCommitting ? (
                <>
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Création du brouillon en cours...</p>
                </>
              ) : (
                <>
                  <CheckCircle className="h-12 w-12 text-green-600 mx-auto" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mt-4">Import terminé</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    Le brouillon de paie a été créé avec succès
                  </p>
                </>
              )}
            </div>
          </WizardStep>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
          disabled={currentStep === 1}
        >
          Précédent
        </Button>
        <Button
          onClick={handleNextStep}
          disabled={
            (currentStep === 1 && !selectedFile) ||
            (currentStep === 3 && errorCount > 0) ||
            isUploading ||
            isValidating ||
            isCommitting
          }
        >
          {currentStep === 4 ? "Terminer" : "Suivant"}
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </div>
    </div>
  )
}
