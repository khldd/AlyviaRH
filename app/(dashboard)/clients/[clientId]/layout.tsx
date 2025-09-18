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
import { mockApi } from "@/lib/mockApi"
import type { Client } from "@/lib/types"
import { ArrowLeft, Building2, Phone, Mail, MapPin } from "lucide-react"
import { cn } from "@/lib/utils"

const tabs = [
  { id: "overview", label: "Vue d'ensemble", href: "" },
  { id: "employees", label: "Employés", href: "/employees" },
  { id: "payroll", label: "Paie", href: "/payroll" },
  { id: "documents", label: "Documents", href: "/documents" },
  { id: "settings", label: "Paramètres", href: "/settings" },
]

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const params = useParams()
  const pathname = usePathname()
  const clientId = params.clientId as string
  const [client, setClient] = useState<Client | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadClient = async () => {
      try {
        const clientData = await mockApi.getClient(clientId)
        setClient(clientData)
      } catch (error) {
        console.error("Failed to load client:", error)
      } finally {
        setIsLoading(false)
      }
    }

    if (clientId) {
      loadClient()
    }
  }, [clientId])

  const getCurrentTab = () => {
    const basePath = `/clients/${clientId}`
    if (pathname === basePath) return "overview"
    if (pathname.includes("/employees")) return "employees"
    if (pathname.includes("/payroll")) return "payroll"
    if (pathname.includes("/documents")) return "documents"
    if (pathname.includes("/settings")) return "settings"
    return "overview"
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

  if (!client) {
    return (
      <div className="text-center py-12">
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Client non trouvé</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">Le client demandé n'existe pas.</p>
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
        <Link href="/clients">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-1" />
            Clients
          </Button>
        </Link>
        <span className="text-gray-400">/</span>
        <span className="text-gray-600 dark:text-gray-400">{client.name}</span>
      </div>

      {/* Client Header */}
      <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={client.logo || "/placeholder.svg"} alt={client.name} />
              <AvatarFallback>
                <Building2 className="h-6 w-6" />
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center space-x-3">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{client.name}</h1>
                <StatusBadge variant={client.status === "active" ? "success" : "neutral"}>
                  {client.status === "active" ? "Actif" : "Inactif"}
                </StatusBadge>
              </div>
              <div className="mt-2 space-y-1">
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <MapPin className="h-3 w-3" />
                  <span>{client.address}</span>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center space-x-1">
                    <Phone className="h-3 w-3" />
                    <span>{client.phone}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Mail className="h-3 w-3" />
                    <span>{client.email}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">CNSS: {client.cnssNumber}</p>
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
            <Link key={tab.id} href={`/clients/${clientId}${tab.href}`}>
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
