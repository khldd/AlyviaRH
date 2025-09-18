// app/api/invites/complete/route.ts
import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { CompleteInviteSchema } from '@/lib/zod-schemas'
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
  const result = CompleteInviteSchema.safeParse(json)

  if (!result.success) {
    return new NextResponse(JSON.stringify({ error: result.error.format() }), { status: 400, headers: { 'Content-Type': 'application/json' } })
  }

  const { token } = result.data

  // 1. Find the invite
  const { data: invite, error: inviteError } = await supabaseAdmin
    .from('invites')
    .select('*')
    .eq('token', token)
    .single()

  if (inviteError || !invite) {
    return new NextResponse(JSON.stringify({ error: 'Invalid invite token.' }), { status: 404, headers: { 'Content-Type': 'application/json' } })
  }

  if (invite.used_at) {
    return new NextResponse(JSON.stringify({ error: 'This invite has already been used.' }), { status: 400, headers: { 'Content-Type': 'application/json' } })
  }

  if (invite.email.toLowerCase() !== user.email?.toLowerCase()) {
    return new NextResponse(JSON.stringify({ error: 'This invite is for a different email address.' }), { status: 403, headers: { 'Content-Type': 'application/json' } })
  }

  // 2. Create the membership
  const { error: membershipError } = await supabaseAdmin.from('memberships').insert({
    user_id: user.id,
    client_id: invite.client_id,
    role: invite.role,
  })

  if (membershipError) {
    console.error('Error creating membership:', membershipError)
    // Handle potential unique constraint violation if membership already exists
    if (membershipError.code === '23505') {
        return new NextResponse(JSON.stringify({ error: 'User is already a member of this client.' }), { status: 409, headers: { 'Content-Type': 'application/json' } })
    }
    return new NextResponse(JSON.stringify({ error: 'Could not join client.' }), { status: 500, headers: { 'Content-Type': 'application/json' } })
  }

  // 3. Mark invite as used
  const { error: updateInviteError } = await supabaseAdmin
    .from('invites')
    .update({ used_at: new Date().toISOString() })
    .eq('id', invite.id)

  if (updateInviteError) {
    // This is not ideal, as the user is a member but the invite is not marked as used.
    // A transaction or a more robust cleanup job would be better here.
    console.error('Failed to mark invite as used:', updateInviteError)
  }

  return NextResponse.json({ message: 'Successfully joined client!' })
}
