'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

function AcceptInvitePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')

  useEffect(() => {
    async function getInviteEmail() {
      if (!token) {
        setError('No invite token provided.')
        return
      }
      // This is a client-side fetch, so RLS won't apply based on user. 
      // We can create a dedicated edge function or a server-side API route to safely get invite details.
      // For now, we assume the token is valid and proceed, but this is not secure.
      // A better approach is to have a server route that validates the token and returns the email.
      setMessage('Loading invite details...')
      // As a temporary workaround, we can't fetch the email securely on the client.
      // The user will have to enter it.
      setMessage('Please enter your email and choose a password to accept the invitation.')
    }
    getInviteEmail()
  }, [token])

  const handleAcceptInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token) {
      setError('No invite token found.')
      return
    }
    if (!email) {
      setError('Email is required.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    setLoading(true)
    setError(null)
    setMessage('')

    // 1. Sign up the user
    setMessage('Creating your account... Please check your email for a confirmation link.')
    const { data: { user }, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    })

    if (signUpError) {
      setError(`Sign-up failed: ${signUpError.message}`)
      setLoading(false)
      return
    }

    if (!user) {
        setError('Could not create user. Please try again.')
        setLoading(false)
        return
    }
    
    setMessage('Account created! Once you confirm your email, you can log in. You will be redirected to the login page.')

    // The flow will be: 
    // 1. User signs up here.
    // 2. User gets a magic link.
    // 3. User clicks link, gets a session, and is redirected to the app.
    // 4. On first login, we can trigger the /api/invites/complete call.
    // This page has done its job by signing them up.
    // A listener in AuthProvider or a dedicated page could call the 'complete' endpoint.

    // For now, we just redirect to login page after a delay.
    setTimeout(() => {
        router.push('/sign-in')
    }, 5000)

    setLoading(false)
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Accept Invitation</CardTitle>
          <CardDescription>Create an account to join your team on AlyviaHR.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAcceptInvite} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Choose a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            {message && <p className="text-blue-500 text-sm">{message}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Processing...' : 'Sign Up & Accept'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default function AcceptInvitePageWrapper() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <AcceptInvitePage />
        </Suspense>
    )
}
