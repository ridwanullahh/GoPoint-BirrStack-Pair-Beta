# بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
# PRODUCTION TODO - POINTS LEARNING PLATFORM

## ✅ COMPLETED
- [x] Project structure and documentation
- [x] Session-based authentication (no JWT/jose)
- [x] Database SDK integration with schema management
- [x] Email integration with Nodemailer
- [x] Basic user registration/login
- [x] Password reset flow
- [x] Basic dashboard structure

## 🔄 IN PROGRESS

### Fix All Non-Islamic Names (CRITICAL - Done)
- [ ] Replace all placeholder names in forms (e.g., "john@example.com" → "ahmed@example.com")
- [ ] Replace all example names in code comments
- [ ] Replace all demo user names with Islamic names (Ahmed, Fatima, Ibrahim, Aisha, etc.)
- [ ] Update all seed data with proper Islamic names

### UI/UX Complete Redesign (CRITICAL)
- [ ] Implement proper mobile-first design with touch targets (min 44px)
- [ ] Add proper shadows and elevation for white cards
- [ ] Implement bottom navigation bar (sticky)
- [ ] Fix spacing and padding throughout (8px minimum between elements)
- [ ] Add proper loading states with skeletons
- [ ] Add smooth page transitions
- [ ] Implement pull-to-refresh on list pages
- [ ] Add proper empty states with illustrations
- [ ] Implement toast notifications properly positioned
- [ ] Add haptic feedback for touch interactions

## 📋 REMAINING TASKS BY PRIORITY

### PRIORITY 1: Core Learning Experience (Items 056-106)

#### Mindmap Viewer (056-069)
- [ ] 056: Display mini-course title at top
- [ ] 057: Show duration estimate and progress indicator  
- [ ] 058: Add large toggle: "🧠 Mindmap Mode" ⟷ "📄 Normal Mode"
- [ ] 059: Load in Mindmap Mode by default
- [ ] 060: Display interactive mindmap with main concept nodes
- [ ] 061: Make mindmap pan-able with single finger drag
- [ ] 062: Make mindmap zoom-able with pinch gesture
- [ ] 063: Color-code nodes: Grey (not viewed), Blue (current), Green (viewed)
- [ ] 064: Make nodes tappable - show bottom sheet with concept details
- [ ] 065: Add double-tap on node to go directly into keynote mindmap
- [ ] 066: Add long-press on node for quick actions menu
- [ ] 067: Show connection lines between related nodes
- [ ] 068: Add reset zoom button (floating, bottom-left)
- [ ] 069: Add completion indicators on nodes (checkmark when explored)

#### Keynote Mindmap Mode (070-078)
- [ ] 070: When user taps "View Keynote", load keynote mindmap
- [ ] 071: Display breadcrumb at top: Mini-course > Concept
- [ ] 072: Show sub-concept nodes branching from main concept
- [ ] 073: Make each sub-node tappable to reveal content in expandable card
- [ ] 074: Allow double-tap on sub-node to drill deeper
- [ ] 075: Support infinite nesting depth
- [ ] 076: Add "Back" button (top-left, large) to return to parent level
- [ ] 077: Add pan and zoom gestures to keynote mindmap
- [ ] 078: Show progress indicator: Nodes explored / Total nodes

#### Normal Mode - Linear Reading (079-085)
- [ ] 079: Convert mindmap to scrollable document when switching to Normal Mode
- [ ] 080: Display hierarchical headings (H1, H2, H3) matching mindmap structure
- [ ] 081: Show rich content: Text, Images, Formulas, Lists, Examples
- [ ] 082: Add table of contents at top (collapsible, tappable links)
- [ ] 083: Add scroll progress indicator at top
- [ ] 084: Include "Switch to Mindmap" toggle button (sticky at top)
- [ ] 085: Make all content touch-friendly: Large text (min 16px), good spacing

#### Flashcards - Spaced Repetition (086-099)
- [ ] 086: Show flashcard deck when user taps "Flashcards" on concept
- [ ] 087: Display flashcard count: New, Review, Mastered
- [ ] 088: Add large "Study Now" button
- [ ] 089: Show flashcard in fullscreen with question on front
- [ ] 090: Allow tap anywhere or swipe-up gesture to flip card
- [ ] 091: Show smooth 3D flip animation to reveal answer
- [ ] 092: After viewing answer, show 4 large buttons: Again, Hard, Good, Easy
- [ ] 093: Implement spaced repetition algorithm (SM-2) with scheduling
- [ ] 094: Track progress: Current card X of Y
- [ ] 095: Add "Skip" button (small, top-right) to skip current card
- [ ] 096: Show session summary after completing deck
- [ ] 097: Add "Study All Flashcards" option for entire mini-course
- [ ] 098: Display "Flashcards Due Today" on dashboard with count
- [ ] 099: Send notification when flashcards due (if enabled)

#### Mini-Course Completion (100-106)
- [ ] 100: Mark mini-course complete when criteria met
- [ ] 101: Show completion animation: "Mini-Course Complete!" with confetti
- [ ] 102: Display completion summary: Time spent, Concepts learned, Flashcards introduced
- [ ] 103: Generate completion certificate with user details
- [ ] 104: Add "Download Certificate" button (PDF)
- [ ] 105: Update mini-course card status to "Completed" with checkmark
- [ ] 106: Track completion in user's profile statistics

### PRIORITY 2: Study Tools (Items 107-132)

#### Flashcard Review Center (107-113)
- [ ] 107: Create "Review Flashcards" page accessible from dashboard
- [ ] 108: Display all due flashcards grouped by mini-course
- [ ] 109: Show count per mini-course
- [ ] 110: Add "Review All" button to study all due cards
- [ ] 111: Allow tapping mini-course to review only those cards
- [ ] 112: Track daily review streak
- [ ] 113: Show calendar heatmap of review activity

#### Bookmarks System (114-118)
- [ ] 114: Allow user to bookmark any mindmap node
- [ ] 115: Create "Bookmarks" page showing all bookmarked concepts
- [ ] 116: Display: Mini-course title, Concept name, Date bookmarked
- [ ] 117: Make bookmark tappable to jump to concept in mindmap
- [ ] 118: Add swipe-to-delete gesture to remove bookmark

#### Notes System (119-124)
- [ ] 119: Allow adding text note to any concept
- [ ] 120: Create "My Notes" page listing all notes
- [ ] 121: Show: Mini-course, Concept, Note preview, Date
- [ ] 122: Make note tappable to view/edit full content
- [ ] 123: Add search within notes
- [ ] 124: Add swipe-to-delete gesture

#### Offline Mode (125-132)
- [ ] 125: Add "Download" button on mini-course page
- [ ] 126: Download mindmap, keynote content, flashcards, images
- [ ] 127: Show "Downloaded" badge on mini-course card
- [ ] 128: Allow full learning experience offline
- [ ] 129: Sync progress automatically when back online
- [ ] 130: Create "Downloads" page showing all downloaded mini-courses
- [ ] 131: Show storage space used
- [ ] 132: Add "Delete Download" button to free space

### PRIORITY 3: Payment System Enhancement (Items 133-154)

#### Purchase Flow (133-145)
- [x] 133: Add "Buy Now" button on mini-course detail page
- [x] 134: Show price clearly before purchase
- [x] 135: Open checkout page with payment method selection
- [x] 136: Integrate Paystack payment modal for card payment
- [x] 137: Show bank transfer details for Monnify
- [x] 138: Show USSD code for Monnify USSD
- [x] 139: Process payment and verify via webhook
- [x] 140: Grant immediate access to mini-course on success
- [x] 141: Send payment confirmation email with receipt
- [ ] 142: Show success message with animation
- [x] 143: For free mini-courses, add "Start Free" button
- [x] 144: Grant immediate access without payment
- [x] 145: Track free mini-course enrollment

#### Payment History (146-150)
- [ ] 146: Create "Payment History" page in profile
- [ ] 147: Display all transactions as cards
- [ ] 148: Show: Date, Mini-course, Amount, Status, Receipt button
- [ ] 149: Make receipt tappable to download PDF
- [ ] 150: Add filter: All, Successful, Failed

#### Bulk Purchase (151-154)
- [ ] 151: On track view, show "Buy All" button
- [ ] 152: Calculate discounted bundle price (e.g., 10% off)
- [ ] 153: Process bulk payment for multiple mini-courses
- [ ] 154: Grant access to all mini-courses in bundle

### PRIORITY 4: Gamification (Items 155-167)

#### Streak System (155-159)
- [x] 155: Track consecutive days user completes learning activity
- [x] 156: Display streak count on dashboard with flame icon
- [ ] 157: Show encouraging message when streak increases
- [ ] 158: Reset to 0 if user misses a day
- [ ] 159: Add streak protection: 2 freezes per month

#### Certificates (160-164)
- [x] 160: Generate certificate automatically when mini-course completed
- [x] 161: Show certificate with user details
- [x] 162: Add "View Certificates" page listing all earned certificates
- [x] 163: Allow downloading each certificate as PDF
- [ ] 164: Make certificates shareable via link

#### Progress Stats (165-167)
- [ ] 165: Display on profile: Total completed, Total study time, Current streak
- [ ] 166: Show completion badges: 1st, 5th, 10th, 25th, 50th completed
- [ ] 167: Track total flashcards mastered

### PRIORITY 5: Admin Panel Enhancement (Items 196-258)

#### Admin Dashboard (196-199)
- [x] 196: Create admin login page
- [x] 197: Display admin dashboard with key metrics
- [x] 198: Make all cards tappable to drill into details
- [ ] 199: Use large buttons and touch targets throughout

#### User Management (200-204)
- [x] 200: Create user list page with search
- [x] 201: Display users as cards with details
- [x] 202: Make user card tappable to view details
- [x] 203: Add user detail page with profile and history
- [x] 204: Add admin actions: Reset password, Grant access, Suspend, Delete

#### Mini-Course Management (205-213)
- [x] 205: Create mini-course list page
- [x] 206: Display each as card with status
- [x] 207: Add "Create New Mini-Course" button
- [x] 208: Build mini-course creation form with all fields
- [x] 209: Add "Save as Draft" and "Publish" buttons
- [x] 210: Allow editing mini-course details
- [x] 211: Allow deleting mini-course with confirmation
- [ ] 212: Show which tracks mini-course belongs to
- [ ] 213: Allow adding mini-course to multiple tracks

#### Track Management (214-219)
- [x] 214: Create track list page
- [x] 215: Display each track as card
- [x] 216: Add "Create New Track" button
- [x] 217: Build track creation form
- [ ] 218: Add track to mini-course assignment interface
- [ ] 219: Allow editing and deleting tracks

#### Visual Content Creation (220-238)
- [ ] 220: Create visual mindmap builder tool
- [ ] 221: Add node creation button (large, floating)
- [ ] 222: Allow dragging nodes to position (touch drag)
- [ ] 223: Add connection lines between nodes
- [ ] 224: Make nodes tappable to edit content
- [ ] 225: Add toolbar: Add node, Delete node, Preview, Save
- [ ] 226: Allow creating keynote mindmaps for each concept
- [ ] 227: Support infinite nesting depth
- [ ] 228: Add preview mode
- [ ] 229: Create rich text editor with formatting buttons
- [ ] 230: Auto-convert heading structure to mindmap hierarchy
- [ ] 231: Add preview toggle for both modes
- [ ] 232: Save content structure to support both modes
- [ ] 233: Create flashcard creation interface
- [ ] 234: Show simple form: Question, Answer, Hint
- [ ] 235: Add "Add Card" button
- [ ] 236: Display list of created cards with edit/delete
- [ ] 237: Support bulk CSV import
- [ ] 238: Add preview button to test flashcards

#### Payment Management (239-245)
- [ ] 239: Display all transactions in list view
- [ ] 240: Show transaction details
- [ ] 241: Add filter options: All, Successful, Failed, Pending
- [ ] 242: Add date range filter
- [ ] 243: Show revenue summary: Today, Week, Month, All time
- [ ] 244: Add manual refund button with confirmation
- [ ] 245: Generate downloadable revenue reports (CSV/PDF)

#### Category & Tag Management (246-253)
- [ ] 246: Create category management page
- [ ] 247: Display all categories with mini-course count
- [ ] 248: Add "Add Category" button
- [ ] 249: Allow editing and deleting categories
- [ ] 250: Create tag management page
- [ ] 251: Add "Add Tag" button
- [ ] 252: Show which mini-courses use each tag
- [ ] 253: Allow editing and deleting tags

#### Content Publishing (254-257)
- [ ] 254: Add "Publish" button on mini-course edit page
- [ ] 255: Show published status clearly (Published/Draft badge)
- [ ] 256: Add "Unpublish" option
- [ ] 257: Only published mini-courses visible to users

### PRIORITY 6: UI/UX Polish (Items 271-297)

#### Mobile-First Design (271-277)
- [ ] 271: Design all pages for mobile screens first (320px-480px)
- [ ] 272: Use responsive design for tablet and desktop
- [ ] 273: Ensure all buttons minimum 44px height
- [ ] 274: Use adequate spacing between touch targets (min 8px)
- [ ] 275: Optimize for thumb reach
- [ ] 276: Support both portrait and landscape orientations
- [ ] 277: Add pull-to-refresh on list pages

#### Performance (278-283)
- [ ] 278: Optimize and compress all images
- [ ] 279: Lazy load images below fold
- [ ] 280: Keep mindmap rendering smooth at 60fps
- [ ] 281: Cache downloaded mini-courses locally
- [ ] 282: Use skeleton screens while content loads
- [ ] 283: Progressive loading: Critical content first

#### Data & Sync (284-287)
- [ ] 284: Store user progress properly
- [ ] 285: Sync progress across devices
- [ ] 286: Handle offline-to-online sync
- [ ] 287: Backup user data regularly

#### Security (288-293)
- [x] 288: Hash passwords before storing
- [ ] 289: Use HTTPS for all communications
- [x] 290: Validate all user inputs
- [x] 291: Secure payment via Monnify/Paystack
- [x] 292: Implement session tokens with expiry
- [ ] 293: Add CSRF protection

#### Accessibility (294-298)
- [ ] 294: Ensure sufficient color contrast
- [ ] 295: Add alt text to images
- [ ] 296: Support keyboard navigation
- [ ] 297: Make font size adjustable

### PRIORITY 7: Additional Features

#### Notifications (258-263)
- [x] 258: Send welcome email after registration
- [x] 259: Send payment confirmation email
- [ ] 260: Send study reminder if user hasn't studied in 3 days
- [ ] 261: Send flashcard review reminder
- [ ] 262: Show notification badge on dashboard
- [ ] 263: Display notification list

#### Help & Support (264-270)
- [ ] 264: Create FAQ page with expandable questions
- [ ] 265: Add "Contact Support" button with form
- [ ] 266: Send support messages to admin email
- [ ] 267: Create "How to Use" guide
- [ ] 268: Add "Send Feedback" button
- [ ] 269: Create feedback form
- [ ] 270: Save feedback for admin review

#### Categories & Tags (181-195)
- [ ] 181-185: Implement category system
- [ ] 186-191: Implement tag system
- [ ] 192-195: Implement track groupings

### PRIORITY 8: Launch Preparation (299-314)

#### Pre-Launch (299-306)
- [ ] 299: Test all user flows on mobile devices
- [ ] 300: Test payment processing with test amounts
- [ ] 301: Create at least 10 complete mini-courses
- [ ] 302: Create at least 3 tracks with assignments
- [ ] 303: Write Terms of Service and Privacy Policy
- [ ] 304: Set up support email
- [ ] 305: Test offline functionality
- [ ] 306: Test touch interactions on actual devices

#### Launch (307-310)
- [ ] 307: Deploy to production server
- [ ] 308: Monitor for errors
- [ ] 309: Track sign-ups and purchases
- [ ] 310: Respond to user feedback

#### Post-Launch (311-314)
- [ ] 311: Fix critical bugs immediately
- [ ] 312: Add more mini-courses based on demand
- [ ] 313: Monitor payment success rates
- [ ] 314: Track user engagement and completion rates

## 🐛 BUGS TO FIX
- [ ] Fix crypto/jsonwebtoken error (replaced with session-based auth)
- [ ] Fix missing db export
- [ ] Fix missing verifyAuth function
- [ ] Test all API routes end-to-end
- [ ] Fix email sending with Nodemailer
- [ ] Test payment webhooks thoroughly

## 📝 NOTES
- All JWT/jose dependencies removed in favor of session-based auth using Web Crypto API
- Email system uses Nodemailer with Gmail App instead of SMTP endpoints
- All names must be Islamic (Ahmed, Fatima, Ibrahim, Aisha, etc.)
- UI must be mobile-first with proper touch targets and native feel
- Brand colors: #05B34D (Green), #F2B91C (Gold), #181F25 (Dark), #E9FBF1 (Light BG), #FFFFFF (White)

# لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
