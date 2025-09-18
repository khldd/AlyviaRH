# AlyviaHR - Multi-Tenant Payroll & HR Platform

A comprehensive Next.js application for managing payroll and HR operations across multiple tenants and clients.

## Features

- **Multi-tenant architecture** with role-based access control
- **Client management** with detailed employee profiles
- **Payroll processing** with import wizards and validation
- **Document generation** system for HR certificates
- **ScanPaie anomaly detection** (Super Admin only)
- **Audit logging** and compliance tracking
- **French localization** for HR terminology

## Quick Start

### Installation

```bash
pnpm install
pnpm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Role Switcher

The application includes a role switcher in the header for demo purposes. You can switch between:

- **Super Admin** - Full system access, ScanPaie, audit logs
- **HR Manager** - Client-scoped access, employee management, payroll
- **Employee** - Limited access to personal data and document requests

### User Roles & Permissions

| Feature | Super Admin | HR Manager | Employee |
|---------|-------------|------------|----------|
| Dashboard | ✅ All tenants | ✅ Scoped to clients | ✅ Personal view |
| Client Management | ✅ All clients | ✅ Assigned clients | ❌ |
| Employee Profiles | ✅ All employees | ✅ Client employees | ✅ Own profile |
| Payroll Runs | ✅ All runs | ✅ Client runs | ❌ |
| Document Requests | ✅ All requests | ✅ Client requests | ✅ Own requests |
| ScanPaie | ✅ System-wide | ❌ | ❌ |
| Audit Logs | ✅ All logs | ❌ | ❌ |

## Mock vs Real Data

This is a **demo application** with mock data and simulated API calls:

- **Mock API**: All data operations use `lib/mockApi.ts` with realistic delays
- **Seed Data**: Sample tenants, clients, employees in `data/seed.json`
- **No Backend**: No real database or authentication system
- **File Uploads**: Simulated file processing for payroll imports

### Required Columns for "Matrice de Paie" Import

When importing payroll data, ensure your Excel file contains these columns:

**Required:**
- `Matricule CNSS` - Employee CNSS number
- `Nom` - Last name
- `Prénom` - First name
- `Salaire Brut` - Gross salary
- `Impôts` - Tax deductions
- `CNSS Salarié` - Employee CNSS contribution
- `CNSS Patronal` - Employer CNSS contribution

**Optional:**
- `Heures Supplémentaires` - Overtime hours
- `Primes` - Bonuses
- `Autres Déductions` - Other deductions
- `Notes` - Additional notes

## Architecture

- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS v4 with shadcn/ui components
- **Forms**: React Hook Form with Zod validation
- **State**: React hooks with SWR for data fetching simulation
- **Charts**: Recharts for data visualization
- **Icons**: Lucide React

## Development

### Project Structure

\`\`\`
app/
├── (auth)/          # Authentication pages
├── (dashboard)/     # Main application pages
├── layout.tsx       # Root layout with theme provider
└── globals.css      # Global styles and CSS variables

components/
├── ui/              # shadcn/ui components
├── layout/          # Navigation and header components
└── dashboard/       # Feature-specific components

lib/
├── types.ts         # TypeScript type definitions
├── mockApi.ts       # Mock API layer
├── constants.ts     # Application constants
└── utils.ts         # Utility functions
\`\`\`

### Key Components

- **Role-based Navigation**: Sidebar adapts based on user permissions
- **Data Tables**: Sortable, filterable tables with pagination
- **Form Validation**: Zod schemas with French error messages
- **Theme Support**: Dark/light mode with system preference
- **Responsive Design**: Mobile-first approach with Tailwind

## Contributing

1. Follow the existing code patterns and TypeScript types
2. Use the mock API for all data operations
3. Maintain French localization for HR terminology
4. Test role-based access controls
5. Update this README for new features

## License

Private - AlyviaHR Internal Use Only
