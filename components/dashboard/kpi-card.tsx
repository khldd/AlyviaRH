import type React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { TrendingUp, TrendingDown } from "lucide-react"
import type { KPICard as KPICardType } from "@/lib/types";
import * as Icons from "lucide-react"

interface KPICardProps {
  kpi: KPICardType
}

export function KPICard({ kpi }: KPICardProps) {
  const IconComponent = Icons[kpi.icon as keyof typeof Icons] as React.ComponentType<{ className?: string }>

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <IconComponent className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{kpi.title}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{kpi.value}</p>
            </div>
          </div>
          {kpi.change && (
            <div
              className={`flex items-center space-x-1 ${
                kpi.change.type === "increase" ? "text-green-600" : "text-red-600"
              }`}
            >
              {kpi.change.type === "increase" ? (
                <TrendingUp className="h-4 w-4" />
              ) : (
                <TrendingDown className="h-4 w-4" />
              )}
              <span className="text-sm font-medium">{kpi.change.value}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
