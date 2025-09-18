-- Enable pgcrypto extension for UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "public";

-- Create a custom type for user roles
CREATE TYPE public.app_role AS ENUM (
    'super_admin',
    'hr_manager',
    'employee'
);

-- Create Clients table (tenants)
CREATE TABLE public.clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.clients IS 'Represents a tenant in the system.';

-- Create Memberships table to link users to clients
CREATE TABLE public.memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    role public.app_role NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, client_id)
);
COMMENT ON TABLE public.memberships IS 'Links users to clients and defines their role within that client.';

-- Create Invites table
CREATE TABLE public.invites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    invited_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    role public.app_role NOT NULL,
    token UUID NOT NULL DEFAULT gen_random_uuid(),
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL DEFAULT now() + interval '7 days',
    UNIQUE (email, client_id) -- Prevent duplicate invites for the same client
);
COMMENT ON TABLE public.invites IS 'Stores pending invitations for users to join a client.';

-- Create Employee Dossiers table
CREATE TABLE public.employee_dossiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL, -- Can be linked to a user later
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT NOT NULL,
    personal_email TEXT,
    phone_number TEXT,
    date_of_birth DATE,
    address TEXT,
    hire_date DATE,
    termination_date DATE,
    status TEXT, -- e.g., 'active', 'on_leave', 'terminated'
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(client_id, email)
);
COMMENT ON TABLE public.employee_dossiers IS 'Contains detailed information about employees of a client.';

-- Add Indexes
CREATE INDEX ON public.memberships (user_id);
CREATE INDEX ON public.memberships (client_id);
CREATE INDEX ON public.invites (token);
CREATE INDEX ON public.invites (client_id);
CREATE INDEX ON public.employee_dossiers (client_id);
CREATE INDEX ON public.employee_dossiers (user_id);

-- Enable Row Level Security (RLS)
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_dossiers ENABLE ROW LEVEL SECURITY;

-- Helper function to get user's role in a specific client
CREATE OR REPLACE FUNCTION public.get_my_role(client_id_to_check UUID)
RETURNS public.app_role AS $$
DECLARE
    my_role public.app_role;
BEGIN
    SELECT role INTO my_role
    FROM public.memberships
    WHERE user_id = auth.uid() AND client_id = client_id_to_check;
    RETURN my_role;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS Policies

-- CLIENTS
CREATE POLICY "Allow read access to clients if user is a member"
ON public.clients
FOR SELECT
USING (
    id IN (
        SELECT client_id FROM public.memberships WHERE user_id = auth.uid()
    )
);

-- MEMBERSHIPS
CREATE POLICY "Allow read access to own membership"
ON public.memberships
FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Allow managers to see other memberships in their client"
ON public.memberships
FOR SELECT
USING (
    client_id IN (
        SELECT client_id FROM public.memberships WHERE user_id = auth.uid() AND role = 'hr_manager'
    )
);

-- INVITES
CREATE POLICY "Allow managers to create and view invites for their client"
ON public.invites
FOR ALL
USING (
    client_id IN (
        SELECT client_id FROM public.memberships WHERE user_id = auth.uid() AND role = 'hr_manager'
    )
);

-- EMPLOYEE DOSSIERS
CREATE POLICY "Allow read access to all dossiers if user is a manager"
ON public.employee_dossiers
FOR SELECT
USING (
    client_id IN (
        SELECT client_id FROM public.memberships WHERE user_id = auth.uid() AND role = 'hr_manager'
    )
);

CREATE POLICY "Allow access to own employee dossier"
ON public.employee_dossiers
FOR SELECT
USING (user_id = auth.uid());

-- TODO: This is a basic RLS setup. A super_admin role would need broader, likely system-level policies
-- that bypass the client_id check. This can be done by checking a custom claim on the user's JWT.
-- Example super_admin policy:
-- CREATE POLICY "Super admins have full access"
-- ON public.clients
-- FOR ALL
-- USING (
--   (get_my_claim('app_role'))::text = 'super_admin'
-- );
