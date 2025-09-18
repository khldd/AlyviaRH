// app/api/invites/route.ts
import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { CreateInviteSchema } from '@/lib/zod-schemas'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function POST(request: Request) {
  const cookieStore = cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { get: (name) => cookieStore.get(name)?.value } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'Content-Type': 'application/json' } })
  }

  const json = await request.json()
  const result = CreateInviteSchema.safeParse(json)

  if (!result.success) {
    return new NextResponse(JSON.stringify({ error: result.error.format() }), { status: 400, headers: { 'Content-Type': 'application/json' } })
  }

  const { clientId, email, role } = result.data

  // TODO: Check if the current user has permission to invite to this client (using RLS or explicit check)

  const { data, error } = await supabaseAdmin
    .from('invites')
    .insert({
      client_id: clientId,
      email,
      role,
      invited_by: user.id,
    })
    .select('token')
    .single()

  if (error) {
    console.error('Error creating invite:', error)
    return new NextResponse(JSON.stringify({ error: 'Could not create invite.' }), { status: 500, headers: { 'Content-Type': 'application/json' } })
  }

  // TODO: Send transactional email with the invite link:
  // const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL}/auth/accept-invite?token=${data.token}`;
  // await sendEmail(email, 'You have been invited to AlyviaHR', `Click here to accept: ${inviteLink}`);

  return NextResponse.json({ token: data.token })
}
