# AlyviaHR - Agent Context Documentation

## Project Overview

AlyviaHR is a comprehensive multi-tenant HR and payroll management platform designed for financial advisors. It provides role-based access control, client management, payroll processing, document management, and administrative tools.

### Key Features
- **Multi-tenant Architecture**: Each advisor manages their own clients
- **Role-based Access Control**: Admin, Advisor, and Client roles with specific permissions
- **Payroll Management**: Import, process, and manage payroll data with ScanPaie integration
- **Document Management**: Handle document requests and approvals
- **Client Portal**: Self-service portal for clients to view payroll and request documents
- **Dashboard Analytics**: KPI tracking and data visualization

## Architecture & Technology Stack

### Frontend
- **Framework**: Next.js 15 with App Router
- **Styling**: Tailwind CSS v4 with shadcn/ui components
- **State Management**: React hooks with SWR for data fetching
- **Authentication**: Mock authentication system (ready for real auth integration)
- **Icons**: Lucide React
- **Charts**: Recharts with shadcn/ui chart components

### Data Layer
- **API**: Mock API system (`lib/mockApi.ts`) simulating real backend
- **Data Storage**: JSON seed data (`data/seed.json`) with in-memory operations
- **Type Safety**: Full TypeScript with Zod schemas for validation

## Project Structure

\`\`\`
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Authentication routes
│   │   ├── login/                # Login page
│   │   └── layout.tsx            # Auth layout
│   ├── (dashboard)/              # Protected dashboard routes
│   │   ├── clients/              # Client management
│   │   │   └── [clientId]/       # Individual client pages
│   │   │       ├── payroll/      # Payroll management
│   │   │       │   ├── import/   # Payroll import
│   │   │       │   └── scan-paie/ # ScanPaie integration
│   │   │       └── documents/    # Document requests
│   │   ├── dashboard/            # Main dashboard
│   │   ├── documents/            # Document management
│   │   ├── settings/             # User settings
│   │   └── layout.tsx            # Dashboard layout with sidebar
│   ├── globals.css               # Global styles and CSS variables
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Root redirect to dashboard
├── components/                   # React components
│   ├── dashboard/                # Dashboard-specific components
│   │   ├── app-sidebar.tsx       # Main navigation sidebar
│   │   ├── kpi-card.tsx          # KPI display component
│   │   └── recent-activity.tsx   # Activity feed component
│   ├── ui/                       # shadcn/ui components
│   │   ├── index.ts              # Barrel export for all UI components
│   │   └── [component].tsx       # Individual UI components
│   └── theme-provider.tsx        # Dark/light theme provider
├── lib/                          # Utility libraries
│   ├── types.ts                  # TypeScript type definitions
│   ├── zod-schemas.ts            # Zod validation schemas
│   ├── constants.ts              # Application constants
│   ├── mockApi.ts                # Mock API implementation
│   └── utils.ts                  # Utility functions (cn, etc.)
├── hooks/                        # Custom React hooks
│   ├── use-debounce.ts           # Debounce hook
│   └── use-pagination.ts         # Pagination hook
└── data/                         # Mock data
    └── seed.json                 # Seed data for development
\`\`\`

## Data Models & Types

### Core Entities

#### User
\`\`\`typescript
interface User {
  id: string
  email: string
  name: string
  role: 'admin' | 'advisor' | 'client'
  advisorId?: string  // For clients, references their advisor
  avatar?: string
  createdAt: string
  lastLogin?: string
}
\`\`\`

#### Client
\`\`\`typescript
interface Client {
  id: string
  name: string
  email: string
  phone?: string
  company?: string
  advisorId: string
  status: 'active' | 'inactive' | 'pending'
  createdAt: string
  lastPayrollDate?: string
  totalEmployees?: number
}
\`\`\`

#### PayrollEntry
\`\`\`typescript
interface PayrollEntry {
  id: string
  clientId: string
  employeeName: string
  employeeId: string
  period: string
  grossSalary: number
  netSalary: number
  socialCharges: number
  taxes: number
  status: 'draft' | 'validated' | 'paid'
  createdAt: string
  validatedAt?: string
  paidAt?: string
}
\`\`\`

#### DocumentRequest
\`\`\`typescript
interface DocumentRequest {
  id: string
  clientId: string
  type: 'payslip' | 'certificate' | 'contract' | 'other'
  description: string
  status: 'pending' | 'in_progress' | 'completed' | 'rejected'
  priority: 'low' | 'medium' | 'high'
  requestedAt: string
  completedAt?: string
  documents?: string[]
  notes?: string
}
\`\`\`

## Role-Based Access Control

### Admin Role
- Full system access
- User management
- System configuration
- All advisor and client data access

### Advisor Role
- Manage their own clients
- Access client payroll data
- Process document requests
- View their own analytics
- Cannot access other advisors' data

### Client Role
- View their own payroll data
- Request documents
- Update their profile
- Cannot access other clients' data

## Mock API System

The application uses a comprehensive mock API system (`lib/mockApi.ts`) that simulates real backend operations:

### Key Functions
- `getUsers()`, `createUser()`, `updateUser()`, `deleteUser()`
- `getClients()`, `createClient()`, `updateClient()`, `deleteClient()`
- `getPayrollEntries()`, `createPayrollEntry()`, `updatePayrollEntry()`
- `getDocumentRequests()`, `createDocumentRequest()`, `updateDocumentRequest()`
- `getDashboardStats()`, `getRecentActivity()`

### Authentication
- `login(email, password)`: Mock login with role-based responses
- `getCurrentUser()`: Returns current user based on mock session
- `logout()`: Clears mock session

## Key Components

### AppSidebar (`components/dashboard/app-sidebar.tsx`)
- Main navigation component
- Role-based menu items
- Collapsible design
- User profile section

### KPICard (`components/dashboard/kpi-card.tsx`)
- Reusable metric display component
- Supports trends and comparisons
- Responsive design

### PayrollImport (`app/(dashboard)/clients/[clientId]/payroll/import/page.tsx`)
- CSV file upload and parsing
- Column mapping interface
- Data validation and preview
- Batch import processing

### ScanPaie Integration (`app/(dashboard)/clients/[clientId]/payroll/scan-paie/page.tsx`)
- Payroll data visualization
- Filtering and search capabilities
- Export functionality
- Status management

## Development Guidelines

### Code Patterns
1. **File Naming**: Use kebab-case for files (`client-list.tsx`)
2. **Component Structure**: Functional components with TypeScript
3. **State Management**: Use React hooks, SWR for server state
4. **Error Handling**: Consistent error boundaries and user feedback
5. **Loading States**: Skeleton components and loading indicators

### Styling Conventions
1. **Tailwind Classes**: Use semantic design tokens (`bg-background`, `text-foreground`)
2. **Component Variants**: Use `cva` (class-variance-authority) for component variants
3. **Responsive Design**: Mobile-first approach with responsive prefixes
4. **Dark Mode**: Full dark mode support with CSS variables

### Data Fetching
1. **SWR**: Use for client-side data fetching and caching
2. **Server Components**: Use for initial data loading where appropriate
3. **Error Handling**: Consistent error states and retry mechanisms
4. **Loading States**: Skeleton components during data fetching

## Important Implementation Details

### Authentication Flow
1. Login form submits to `mockApi.login()`
2. Mock session stored in localStorage
3. `getCurrentUser()` checks session and returns user data
4. Role-based redirects and access control

### Payroll Import Process
1. File upload and validation
2. CSV parsing and column detection
3. Data mapping interface
4. Preview and validation
5. Batch processing and error handling

### Document Request Workflow
1. Client creates request through portal
2. Advisor receives notification
3. Status updates through processing
4. Document attachment and completion

### Multi-tenant Data Isolation
- All data queries filtered by `advisorId`
- Client role restricted to own data
- Admin role has full access override

## Environment & Configuration

### Required Environment Variables
- `NEXT_PUBLIC_APP_URL`: Application base URL
- `NODE_ENV`: Environment (development/production)

### Mock Data Structure
The `data/seed.json` file contains:
- 3 users (admin, advisor, client)
- 5 sample clients
- 50+ payroll entries
- 10+ document requests
- Activity logs and KPI data

## Testing & Quality Assurance

### Type Safety
- Full TypeScript coverage
- Zod schemas for runtime validation
- Strict type checking enabled

### Code Quality
- ESLint configuration
- Prettier formatting
- Consistent naming conventions

## Future Considerations

### Real Backend Integration
- Replace mock API with real endpoints
- Implement proper authentication (NextAuth.js recommended)
- Add database integration (Supabase/PostgreSQL recommended)
- Implement file upload/storage

### Performance Optimizations
- Implement proper caching strategies
- Add pagination for large datasets
- Optimize bundle size
- Add service worker for offline support

### Security Enhancements
- Implement proper RBAC with JWT tokens
- Add input sanitization
- Implement rate limiting
- Add audit logging

This documentation provides complete context for understanding and modifying the AlyviaHR project. The codebase follows modern React/Next.js patterns with a focus on type safety, user experience, and maintainability.
