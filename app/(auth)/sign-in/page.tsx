"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Eye, EyeOff, Building2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function SignInPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Mock authentication - in real app would call API
    setTimeout(() => {
      setIsLoading(false)
      toast({
        title: "Connexion réussie",
        description: "Bienvenue dans AlyviaHR",
      })
      router.push("/dashboard")
    }, 1000)
  }

  return (
    <Card className="shadow-2xl border-0 bg-white/95 dark:bg-gray-900/95 backdrop-blur">
      <CardHeader className="space-y-4 text-center">
        <div className="mx-auto w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center">
          <Building2 className="w-6 h-6 text-white" />
        </div>
        <div>
          <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">Connexion à AlyviaHR</CardTitle>
          <CardDescription className="text-gray-600 dark:text-gray-400">
            Accédez à votre plateforme RH et paie
          </CardDescription>
        </div>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="votre@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="focus-ring"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Mot de passe</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="focus-ring pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4 text-gray-400" />
                ) : (
                  <Eye className="w-4 h-4 text-gray-400" />
                )}
                <span className="sr-only">{showPassword ? "Masquer" : "Afficher"} le mot de passe</span>
              </Button>
            </div>
          </div>

          <Alert className="bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800">
            <AlertDescription className="text-sm text-blue-800 dark:text-blue-200">
              <strong>Demo:</strong> Utilisez n'importe quel email/mot de passe pour vous connecter
            </AlertDescription>
          </Alert>
        </CardContent>

        <CardFooter className="flex flex-col space-y-4">
          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 focus-ring" disabled={isLoading}>
            {isLoading ? "Connexion..." : "Se connecter"}
          </Button>

          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            Pas encore de compte ?{" "}
            <Link
              href="/sign-up"
              className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium focus-ring rounded"
            >
              Créer un compte
            </Link>
          </div>
        </CardFooter>
      </form>
    </Card>
  )
}
