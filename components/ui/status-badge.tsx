import type React from "react"
import { cn } from "@/lib/utils"

interface StatusBadgeProps {
  variant: "success" | "warning" | "error" | "info" | "neutral"
  children: React.ReactNode
  className?: string
}

export function StatusBadge({ variant, children, className }: StatusBadgeProps) {
  return <span className={cn("status-badge", variant, className)}>{children}</span>
}
