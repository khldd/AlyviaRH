"use client"

import type React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  LayoutDashboard,
  Users,
  FileText,
  Search,
  Settings,
  ChevronLeft,
  Building2,
  UserCheck,
  CreditCard,
} from "lucide-react"
import type { UserRole } from "@/lib/types"

interface SidebarProps {
  userRole: UserRole
  isCollapsed: boolean
  onToggleCollapse: () => void
}

interface NavItem {
  title: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  roles: UserRole[]
  badge?: string
}

const navItems: NavItem[] = [
  {
    title: "Tableau de bord",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["super_admin", "hr_manager", "employee"],
  },
  {
    title: "Clients",
    href: "/clients",
    icon: Building2,
    roles: ["super_admin", "hr_manager"],
  },
  {
    title: "Employés",
    href: "/employees",
    icon: Users,
    roles: ["super_admin", "hr_manager"],
  },
  {
    title: "Demandes",
    href: "/requests",
    icon: FileText,
    roles: ["super_admin", "hr_manager"],
    badge: "3",
  },
  {
    title: "ScanPaie",
    href: "/scanpaie",
    icon: Search,
    roles: ["super_admin"],
  },
  {
    title: "Mes fiches de paie",
    href: "/my-payslips",
    icon: CreditCard,
    roles: ["employee"],
  },
  {
    title: "Mon profil",
    href: "/my-profile",
    icon: UserCheck,
    roles: ["employee"],
  },
]

const adminItems: NavItem[] = [
  {
    title: "Audit",
    href: "/admin/audit",
    icon: Settings,
    roles: ["super_admin"],
  },
]

export function Sidebar({ userRole, isCollapsed, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname()

  const filteredNavItems = navItems.filter((item) => item.roles.includes(userRole))
  const filteredAdminItems = adminItems.filter((item) => item.roles.includes(userRole))

  return (
    <div
      className={cn(
        "relative flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-300",
        isCollapsed ? "w-16" : "w-64",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
        {!isCollapsed && (
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Building2 className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg text-gray-900 dark:text-white">AlyviaHR</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleCollapse}
          className={cn("h-8 w-8 p-0 hover:bg-gray-100 dark:hover:bg-gray-800", isCollapsed && "mx-auto")}
        >
          <ChevronLeft className={cn("h-4 w-4 transition-transform", isCollapsed && "rotate-180")} />
          <span className="sr-only">{isCollapsed ? "Étendre" : "Réduire"} la barre latérale</span>
        </Button>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-2">
          {filteredNavItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")

            return (
              <Link key={item.href} href={item.href}>
                <Button
                  variant={isActive ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start h-10 px-3 font-medium transition-colors",
                    isActive && "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
                    !isActive && "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800",
                    isCollapsed && "px-2",
                  )}
                >
                  <Icon className={cn("h-4 w-4", !isCollapsed && "mr-3")} />
                  {!isCollapsed && (
                    <>
                      <span className="flex-1 text-left">{item.title}</span>
                      {item.badge && (
                        <span className="ml-auto bg-blue-600 text-white text-xs rounded-full px-2 py-0.5">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </Button>
              </Link>
            )
          })}
        </nav>

        {filteredAdminItems.length > 0 && (
          <>
            <Separator className="my-4" />
            <div className="space-y-2">
              {!isCollapsed && (
                <h4 className="px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Administration
                </h4>
              )}
              {filteredAdminItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/")

                return (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant={isActive ? "secondary" : "ghost"}
                      className={cn(
                        "w-full justify-start h-10 px-3 font-medium transition-colors",
                        isActive && "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300",
                        !isActive && "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800",
                        isCollapsed && "px-2",
                      )}
                    >
                      <Icon className={cn("h-4 w-4", !isCollapsed && "mr-3")} />
                      {!isCollapsed && <span>{item.title}</span>}
                    </Button>
                  </Link>
                )
              })}
            </div>
          </>
        )}
      </ScrollArea>
    </div>
  )
}
