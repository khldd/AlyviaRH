import type React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, Circle, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface WizardStepProps {
  step: number
  title: string
  description: string
  status: "pending" | "current" | "completed" | "error"
  children?: React.ReactNode
}

export function WizardStep({ step, title, description, status, children }: WizardStepProps) {
  const getIcon = () => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-600" />
      case "error":
        return <AlertCircle className="h-5 w-5 text-red-600" />
      case "current":
        return <Circle className="h-5 w-5 text-blue-600 fill-blue-600" />
      default:
        return <Circle className="h-5 w-5 text-gray-400" />
    }
  }

  const getBadgeVariant = () => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200"
      case "error":
        return "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200"
      case "current":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/40 dark:text-gray-200"
    }
  }

  return (
    <Card className={cn("transition-all", status === "current" && "ring-2 ring-blue-500 ring-opacity-50")}>
      <CardHeader>
        <div className="flex items-center space-x-3">
          {getIcon()}
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <CardTitle className="text-lg">
                Étape {step}: {title}
              </CardTitle>
              <Badge variant="secondary" className={getBadgeVariant()}>
                {status === "completed"
                  ? "Terminé"
                  : status === "error"
                    ? "Erreur"
                    : status === "current"
                      ? "En cours"
                      : "En attente"}
              </Badge>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{description}</p>
          </div>
        </div>
      </CardHeader>
      {children && <CardContent>{children}</CardContent>}
    </Card>
  )
}
