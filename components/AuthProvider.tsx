'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import type { User } from '@supabase/supabase-js'

// Define a type for our membership
export interface Membership {
  id: string;
  client_id: string;
  role: 'super_admin' | 'hr_manager' | 'employee';
  clients: {
    name: string;
  }[] | null;
}

interface AuthContextType {
  user: User | null
  memberships: Membership[]
  loading: boolean
}

const AuthContext = createContext<AuthContextType>({ user: null, memberships: [], loading: true })

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [memberships, setMemberships] = useState<Membership[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      if (session?.user) {
        await fetchMemberships(session.user.id)
      }
      setLoading(false)
    }

    getInitialSession()

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        await fetchMemberships(session.user.id)
      } else {
        setMemberships([])
      }
      setLoading(false)
    })

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [])

  const fetchMemberships = async (userId: string) => {
    const { data, error } = await supabase
      .from('memberships')
      .select(`
        id,
        role,
        client_id,
        clients ( name )
      `)
      .eq('user_id', userId)

    if (error) {
      console.error('Error fetching memberships:', error)
      setMemberships([])
    } else {
      setMemberships(data as Membership[])
    }
  }

  return (
    <AuthContext.Provider value={{ user, memberships, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
