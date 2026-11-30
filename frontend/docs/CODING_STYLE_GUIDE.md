# بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

# Points Platform - Coding Style Guide

## Language & Framework Standards

### TypeScript
- **Strict Mode**: Always enabled
- **Type Safety**: No `any` types without explicit justification
- **Interfaces over Types**: Use interfaces for object shapes
- **Named Exports**: Prefer named exports over default exports

### Next.js Best Practices
- **App Router**: Use Next.js 15+ App Router exclusively
- **Server Components**: Default to Server Components; use 'use client' only when necessary
- **API Routes**: All data mutations through API routes (`/app/api/*`)
- **Server Actions**: For form submissions and simple mutations
- **No Client-Side Data Fetching**: Use Server Components or API routes

## Code Organization

### File Structure
\`\`\`
app/
├── (public)/           # Public-facing pages
├── (dashboard)/        # User dashboard (protected)
├── (admin)/           # Admin panel (protected)
├── api/               # API routes
├── layout.tsx
└── page.tsx
components/
├── ui/                # shadcn components
├── features/          # Feature-specific components
└── shared/            # Shared components
lib/
├── db/                # Database utilities
├── auth/              # Authentication utilities
├── payments/          # Payment integrations
└── utils.ts
\`\`\`

### Naming Conventions
- **Files**: kebab-case (`user-profile.tsx`)
- **Components**: PascalCase (`UserProfile`)
- **Functions**: camelCase (`getUserData`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_RETRIES`)
- **Types/Interfaces**: PascalCase with descriptive names (`UserProfile`, `MiniCourseData`)

## Component Guidelines

### Component Structure
\`\`\`typescript
'use client' // Only if needed

import { /* dependencies */ } from 'package'
import { /* local imports */ } from '@/lib'

interface ComponentProps {
  // Props definition
}

export function ComponentName({ prop1, prop2 }: ComponentProps) {
  // Hooks
  // Event handlers
  // Render logic
  
  return (
    // JSX
  )
}
\`\`\`

### Performance
- **Memoization**: Use `React.memo` for expensive renders
- **Callbacks**: Use `useCallback` for functions passed to children
- **Effects**: Keep `useEffect` dependencies minimal and explicit
- **Code Splitting**: Use dynamic imports for large components

## Database Operations

### Schema First Approach
- Define schemas in `lib/db/schemas.ts`
- Always validate data before insertion
- Use TypeScript interfaces that match schemas
- Auto-create missing collections on startup

### CRUD Operations
\`\`\`typescript
// Always use API routes for mutations
// POST /api/collection
// GET /api/collection
// PUT /api/collection/[id]
// DELETE /api/collection/[id]
\`\`\`

### Data Validation
- Validate all inputs server-side
- Use Zod for runtime type checking
- Return proper error responses
- Log validation failures

## Error Handling

### Try-Catch Blocks
\`\`\`typescript
try {
  const result = await operation()
  return { success: true, data: result }
} catch (error) {
  console.error('[Component/Function]:', error)
  return { success: false, error: 'User-friendly message' }
}
\`\`\`

### API Error Responses
\`\`\`typescript
return NextResponse.json(
  { error: 'Descriptive error message' },
  { status: 400 }
)
\`\`\`

## Security Best Practices

### Authentication
- Never expose tokens or credentials client-side
- Always validate sessions server-side
- Use httpOnly cookies for session management
- Implement rate limiting on auth endpoints

### Data Access
- Always validate user permissions
- Sanitize user inputs
- Use prepared statements (SDK handles this)
- Never trust client-side data

### Payment Security
- Never store card details
- Use payment gateway SDKs
- Verify webhooks signatures
- Log all payment events

## Code Quality

### Comments
\`\`\`typescript
// Use comments for complex logic
// Explain WHY, not WHAT

// Bad: Increment counter
count++

// Good: Track failed login attempts for security
failedAttempts++
\`\`\`

### Functions
- **Single Responsibility**: One function, one purpose
- **Max Length**: 50 lines (guideline, not strict)
- **Pure Functions**: Prefer pure functions
- **Descriptive Names**: Function names should explain what they do

### DRY Principle
- Extract repeated logic into utilities
- Create reusable components
- Use custom hooks for shared logic

## Testing Strategy

### What to Test
- API routes (all CRUD operations)
- Authentication flows
- Payment processing
- Schema validation
- Critical user flows

### Manual Testing Checklist
- [ ] Mobile responsiveness
- [ ] Touch interactions
- [ ] Offline functionality
- [ ] Payment flows
- [ ] Admin operations

## Git Practices

### Commit Messages
\`\`\`
feat: Add mindmap zoom functionality
fix: Resolve flashcard flip animation
refactor: Extract payment logic to utility
docs: Update API documentation
\`\`\`

### Branch Strategy
- `main`: Production-ready code
- `development`: Active development
- `feature/*`: New features
- `fix/*`: Bug fixes

## Performance Targets

- **First Contentful Paint**: < 1.5s
- **Time to Interactive**: < 3s
- **Lighthouse Score**: > 90
- **Mobile Optimization**: Priority

## Accessibility

- **ARIA Labels**: Required for interactive elements
- **Keyboard Navigation**: All actions accessible via keyboard
- **Color Contrast**: WCAG AA minimum
- **Touch Targets**: Minimum 44x44px
- **Screen Reader**: Test with screen reader

## Islamic Best Practices

- Start all critical operations with "Bismillah"
- Include Shahadatyn in documentation
- Use "In sha Allah" for future references
- Maintain halal business practices in all features

---

# أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ
# لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
