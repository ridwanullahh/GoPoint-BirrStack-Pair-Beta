# بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

# Points Platform - UI/UX Style Guide

## Design Philosophy

**Mobile-First Native Feel**: Design for mobile touchscreens first, enhance for desktop
**E-Learning Optimized**: Reduce cognitive load, maximize retention
**Elevated Design**: White cards with subtle shadows create depth
**Islamic Values**: Clean, professional, purpose-driven design

## Brand Colors

### Primary Palette
\`\`\`css
--primary-green: #05B34D;     /* Primary actions, success states */
--accent-gold: #F2B91C;       /* Premium features, achievements */
--dark: #181F25;              /* Text, headers */
--light-bg: #E9FBF1;          /* Page backgrounds */
--white: #FFFFFF;             /* Cards, panels */
\`\`\`

### Semantic Colors
\`\`\`css
--success: #05B34D;           /* Completion, correct answers */
--warning: #F2B91C;           /* Alerts, review needed */
--error: #DC2626;             /* Errors, failed states */
--info: #0EA5E9;              /* Information, tips */
--text-primary: #181F25;      /* Main text */
--text-secondary: #6B7280;    /* Secondary text */
--border: #E5E7EB;            /* Borders, dividers */
\`\`\`

### Usage Guidelines
- **Primary Green**: CTA buttons, progress indicators, success states
- **Accent Gold**: Premium badges, achievements, special features
- **Dark**: Headlines, body text, high-contrast elements
- **Light Background**: Page backgrounds, sections
- **White**: Cards, modals, elevated panels

## Typography

### Font Families
\`\`\`css
--font-display: 'Inter', system-ui, sans-serif;    /* Headings */
--font-body: 'Inter', system-ui, sans-serif;       /* Body text */
--font-mono: 'JetBrains Mono', monospace;          /* Code */
\`\`\`

### Font Scale (Mobile-First)
\`\`\`css
/* Mobile (320px+) */
--text-xs: 0.75rem;      /* 12px - Captions, labels */
--text-sm: 0.875rem;     /* 14px - Secondary text */
--text-base: 1rem;       /* 16px - Body text */
--text-lg: 1.125rem;     /* 18px - Subheadings */
--text-xl: 1.25rem;      /* 20px - Section titles */
--text-2xl: 1.5rem;      /* 24px - Page titles */
--text-3xl: 1.875rem;    /* 30px - Hero headlines */

/* Desktop (1024px+) */
--text-base: 1.125rem;   /* 18px - More comfortable reading */
--text-2xl: 2rem;        /* 32px - Larger headlines */
--text-3xl: 2.5rem;      /* 40px - Hero headlines */
\`\`\`

### Line Heights
- **Headlines**: 1.2 (tight, impactful)
- **Body Text**: 1.6 (comfortable reading)
- **UI Text**: 1.5 (balanced)

### Font Weights
- **Regular**: 400 (body text)
- **Medium**: 500 (emphasis, labels)
- **Semibold**: 600 (subheadings, buttons)
- **Bold**: 700 (headlines)

## Spacing System

### Scale (8px base)
\`\`\`css
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-5: 1.25rem;   /* 20px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-10: 2.5rem;   /* 40px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
\`\`\`

### Component Spacing
- **Cards**: Padding 20px (mobile), 24px (desktop)
- **Sections**: Margin 32px (mobile), 48px (desktop)
- **Form Fields**: Margin-bottom 16px
- **Button Groups**: Gap 12px

## Elevation (Shadows)

### Card Shadows
\`\`\`css
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
             0 2px 4px -1px rgba(0, 0, 0, 0.06);
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
             0 4px 6px -2px rgba(0, 0, 0, 0.05);
--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1),
             0 10px 10px -5px rgba(0, 0, 0, 0.04);
\`\`\`

### Usage
- **Cards**: shadow-md (elevated white cards)
- **Modals**: shadow-xl (prominent dialogs)
- **Buttons**: shadow-sm (subtle depth)
- **Dropdowns**: shadow-lg (overlays)

## Border Radius

\`\`\`css
--radius-sm: 0.375rem;   /* 6px - Small elements */
--radius-md: 0.5rem;     /* 8px - Buttons, inputs */
--radius-lg: 0.75rem;    /* 12px - Cards */
--radius-xl: 1rem;       /* 16px - Large panels */
--radius-full: 9999px;   /* Full rounded (avatars) */
\`\`\`

## Touch Targets

### Minimum Sizes
- **Primary Buttons**: 60px height (thumb-friendly)
- **Secondary Buttons**: 50px height
- **Icon Buttons**: 44x44px minimum
- **List Items**: 56px height minimum
- **Toggle Switches**: 48x28px

### Spacing Between Targets
- **Minimum Gap**: 8px (prevent misclicks)
- **Comfortable Gap**: 12px (standard)
- **Section Gap**: 16px+ (clear separation)

## Components

### Buttons

#### Primary Button
\`\`\`tsx
<button className="
  w-full h-[60px] 
  bg-primary-green hover:bg-green-600 
  text-white font-semibold 
  rounded-lg shadow-sm 
  active:scale-95 transition-all
">
  Start Learning
</button>
\`\`\`

#### Secondary Button
\`\`\`tsx
<button className="
  w-full h-[50px] 
  bg-white border-2 border-primary-green 
  text-primary-green font-semibold 
  rounded-lg 
  active:scale-95 transition-all
">
  Learn More
</button>
\`\`\`

### Cards

#### Elevated Card
\`\`\`tsx
<div className="
  bg-white rounded-lg 
  shadow-md 
  p-5 
  border border-gray-100
">
  {/* Content */}
</div>
\`\`\`

#### Interactive Card
\`\`\`tsx
<div className="
  bg-white rounded-lg 
  shadow-md hover:shadow-lg 
  p-5 
  border border-gray-100
  active:scale-[0.98] transition-all
  cursor-pointer
">
  {/* Content */}
</div>
\`\`\`

### Form Inputs

#### Text Input
\`\`\`tsx
<input className="
  w-full h-[50px] 
  px-4 
  bg-white border-2 border-gray-200 
  focus:border-primary-green focus:ring-2 focus:ring-green-100 
  rounded-lg 
  text-base
  outline-none transition-all
" />
\`\`\`

#### Text Area
\`\`\`tsx
<textarea className="
  w-full min-h-[120px] 
  px-4 py-3 
  bg-white border-2 border-gray-200 
  focus:border-primary-green focus:ring-2 focus:ring-green-100 
  rounded-lg 
  text-base
  outline-none transition-all
  resize-vertical
" />
\`\`\`

### Navigation

#### Bottom Navigation
\`\`\`tsx
<nav className="
  fixed bottom-0 left-0 right-0 
  bg-white border-t border-gray-200 
  shadow-lg 
  h-[70px] 
  flex items-center justify-around
  safe-area-inset-bottom
">
  {/* Nav items */}
</nav>
\`\`\`

### Progress Indicators

#### Progress Bar
\`\`\`tsx
<div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
  <div 
    className="h-full bg-primary-green transition-all duration-300"
    style={{ width: '60%' }}
  />
</div>
\`\`\`

#### Circular Progress
\`\`\`tsx
<div className="relative w-16 h-16">
  <svg className="transform -rotate-90">
    <circle 
      cx="32" cy="32" r="28" 
      stroke="#E5E7EB" 
      strokeWidth="4" 
      fill="none" 
    />
    <circle 
      cx="32" cy="32" r="28" 
      stroke="#05B34D" 
      strokeWidth="4" 
      fill="none"
      strokeDasharray={`${60 * 1.76} ${100 * 1.76}`}
    />
  </svg>
  <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold">
    60%
  </span>
</div>
\`\`\`

## Animations

### Durations
\`\`\`css
--duration-fast: 150ms;      /* Micro-interactions */
--duration-base: 200ms;      /* Standard transitions */
--duration-slow: 300ms;      /* Complex animations */
--duration-slower: 500ms;    /* Page transitions */
\`\`\`

### Easing
\`\`\`css
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
--ease-out: cubic-bezier(0, 0, 0.2, 1);
--ease-in: cubic-bezier(0.4, 0, 1, 1);
--ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);
\`\`\`

### Common Animations
\`\`\`css
/* Fade In */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Slide Up */
@keyframes slideUp {
  from { 
    opacity: 0;
    transform: translateY(10px);
  }
  to { 
    opacity: 1;
    transform: translateY(0);
  }
}

/* Scale Pop */
@keyframes scalePop {
  0% { transform: scale(0.95); }
  50% { transform: scale(1.02); }
  100% { transform: scale(1); }
}
\`\`\`

## Responsive Breakpoints

\`\`\`css
--mobile: 320px;      /* Small phones */
--mobile-lg: 480px;   /* Large phones */
--tablet: 768px;      /* Tablets */
--desktop: 1024px;    /* Desktop */
--desktop-lg: 1440px; /* Large desktop */
\`\`\`

## Mobile-First Approach

### Design Order
1. **Design for 375px** (iPhone standard)
2. **Test on 320px** (small phones)
3. **Enhance for 768px+** (tablet)
4. **Optimize for 1024px+** (desktop)

### Touch Optimizations
- Large, clearly labeled buttons
- Generous spacing between interactive elements
- Swipe gestures for common actions
- Pull-to-refresh on lists
- Bottom sheet modals (easier to reach)
- Sticky bottom navigation

## E-Learning UX Patterns

### Information Hierarchy
1. **Current Task** (most prominent)
2. **Progress Indicators** (always visible)
3. **Next Action** (clear CTA)
4. **Secondary Options** (accessible but not distracting)

### Content Layout
- **Short Paragraphs**: 2-3 sentences max
- **Bullet Points**: For scannable content
- **Visual Breaks**: Images, icons, whitespace
- **Progressive Disclosure**: Show details on demand

### Learning Flow
1. **Clear Entry Point**: "Start Learning" button
2. **Progress Feedback**: Show completion %
3. **Chunked Content**: Bite-sized lessons
4. **Immediate Feedback**: Instant validation
5. **Achievement Moments**: Celebrate completion

## Accessibility

### Color Contrast
- **Text on White**: Minimum 4.5:1 ratio
- **Large Text**: Minimum 3:1 ratio
- **Interactive Elements**: Clear focus states

### Focus States
\`\`\`css
.interactive:focus-visible {
  outline: 2px solid #05B34D;
  outline-offset: 2px;
}
\`\`\`

### Screen Reader Support
- Semantic HTML elements
- ARIA labels for icons
- Skip navigation links
- Descriptive alt text

## Loading States

### Skeleton Screens
\`\`\`tsx
<div className="animate-pulse">
  <div className="h-6 bg-gray-200 rounded w-3/4 mb-4" />
  <div className="h-4 bg-gray-200 rounded w-full mb-2" />
  <div className="h-4 bg-gray-200 rounded w-5/6" />
</div>
\`\`\`

### Spinners
\`\`\`tsx
<div className="
  w-8 h-8 
  border-4 border-gray-200 border-t-primary-green 
  rounded-full 
  animate-spin
" />
\`\`\`

## Error States

### Inline Errors
\`\`\`tsx
<div className="mt-1 text-sm text-red-600 flex items-center gap-2">
  <AlertCircle className="w-4 h-4" />
  <span>Email is required</span>
</div>
\`\`\`

### Toast Notifications
\`\`\`tsx
<div className="
  fixed top-4 right-4 left-4 md:left-auto md:w-96
  bg-white border-l-4 border-primary-green
  shadow-xl rounded-lg
  p-4
  animate-slideDown
">
  <p className="font-semibold">Success!</p>
  <p className="text-sm text-gray-600">Your changes have been saved.</p>
</div>
\`\`\`

## Islamic Design Elements

### Arabic Text Support
- Right-to-left (RTL) support for Arabic content
- Appropriate Arabic fonts (Noto Naskh Arabic)
- Bismillah placement at page tops
- Respectful color usage (green association)

---

# أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ
# لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
