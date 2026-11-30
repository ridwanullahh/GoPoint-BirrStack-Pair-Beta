# بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
# أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ

---

# POINTS LEARNING PLATFORM
## NUMBERED TODO SPECIFICATIONS - SIMPLE MVP
### Mobile/Touch-First | Pay-Per-Mini-Course Model

---

## PLATFORM STRUCTURE

**MINI-COURSE (Topic)** = Independent learning unit (20-60 min)
- Has its own price (Free or Paid)
- Can belong to multiple tracks
- Purchased once, owned forever

**TRACK (Course)** = Collection of mini-courses (e.g., MTS101)
- Groups related mini-courses together
- No track pricing (users buy individual mini-courses)
- Example: MTS101 contains 15 mini-courses

---

## 1. PUBLIC WEBSITE (Touch-First)

### 1.1 Landing Page
**001.** Create mobile-first homepage with hero section
**002.** Add headline: "Master Any Topic in Under 1 Hour"
**003.** Display single demo mindmap image/animation
**004.** Show 3 benefit cards: Visual Learning, Fast Mastery, High Retention
**005.** Add large "Start Free" button (thumb-friendly, 60px min height)
**006.** Create simple pricing section explaining pay-per-topic model
**007.** Add footer with About, Contact, Terms, Privacy links

### 1.2 Browse Mini-Courses
**008.** Create browsable mini-course library page
**009.** Display each mini-course as card with: Title, Duration, Price/Free badge, Track tag
**010.** Add search bar at top (large touch target)
**011.** Add filter button opening bottom sheet with:
  - Subject category (multi-select)
  - Level (High School, 100L, 200L, etc.)
  - Price (Free, Paid, Price range)
  - Tags
**012.** Add sort dropdown: Popular, Newest, Price (Low-High), Name (A-Z)
**013.** Make cards tappable to open mini-course detail page

### 1.3 Browse Tracks
**014.** Create tracks library page showing all course tracks
**015.** Display track card with: Code (e.g., MTS101), Title, Mini-course count, Subject
**016.** Make track card tappable to show all mini-courses in that track
**017.** Show which mini-courses user owns vs needs to buy

### 1.4 Mini-Course Detail Page (Preview)
**018.** Display mini-course title and description
**019.** Show duration estimate and difficulty level
**020.** Display price or "Free" badge
**021.** Show which tracks this mini-course belongs to
**022.** Display tags (e.g., "Calculus", "Differentiation", "Beginner")
**023.** Show mindmap preview image
**024.** Display learning objectives (3-5 bullet points)
**025.** Add large "Buy Now" or "Start Free" button
**026.** Show "Preview First Concept" button (free preview of one concept)

### 1.5 Authentication (Touch-Optimized)
**027.** Create registration form with large input fields (min 50px height)
  - Full Name
  - Email
  - Password (with show/hide toggle)
**028.** Add "Sign Up" button (full-width, 60px height)
**029.** Create login form (Email, Password, large inputs)
**030.** Add "Forgot Password" link opening email reset form
**031.** Build simple 2-screen onboarding:
  - Screen 1: Select academic level (large tappable cards)
  - Screen 2: Select field of study (searchable list)
**032.** Add logout button in profile menu

---

## 2. USER DASHBOARD (Touch-First)

### 2.1 Main Dashboard
**033.** Display "Assalamu Alaikum, [Name]" greeting at top
**034.** Show "Continue Learning" card with:
  - Current mini-course title
  - Progress indicator
  - Large "Resume" button
**035.** Display study streak counter with flame icon
**036.** Show "My Mini-Courses" section with horizontal scroll cards
**037.** Display each owned mini-course card with:
  - Title
  - Progress bar
  - Last accessed time
  - Tap to open
**038.** Add "Flashcards Due Today: X" widget with "Review Now" button
**039.** Create "Browse Mini-Courses" button to explore library
**040.** Display recent achievements (if any earned)

### 2.2 Bottom Navigation (Always Visible)
**041.** Create bottom nav bar with 4 large icons (equal width):
  - Home (house icon)
  - My Learning (book icon)
  - Explore (compass icon)
  - Profile (user icon)
**042.** Make navigation sticky at bottom
**043.** Highlight active tab with color/underline

---

## 3. MY LEARNING SECTION (Touch-First)

### 3.1 Owned Mini-Courses
**044.** Display grid of all purchased mini-courses (2 columns on mobile)
**045.** Show for each: Title, Progress %, Status badge (New/In Progress/Complete)
**046.** Add "Continue" button on each card (large, touch-friendly)
**047.** Add filter tabs at top: All, In Progress, Completed
**048.** Add sort button: Recent, Progress, Name
**049.** Show empty state if no mini-courses owned: "Browse mini-courses to start learning"

### 3.2 Browse by Tracks
**050.** Add "View by Tracks" toggle at top
**051.** Display all tracks with mini-courses user owns
**052.** Show track card with: Code, Title, Progress (owned/total mini-courses)
**053.** Tap track to see all mini-courses in that track
**054.** Show which mini-courses in track are owned (green checkmark) vs locked (grey lock)
**055.** Allow buying locked mini-courses directly from track view

---

## 4. MINI-COURSE LEARNING EXPERIENCE (Touch-First)

### 4.1 Entry Screen
**056.** Display mini-course title at top
**057.** Show duration estimate and progress indicator
**058.** Add large toggle at top: "🧠 Mindmap Mode" ⟷ "📄 Normal Mode" (easy thumb switch)
**059.** Load in Mindmap Mode by default

### 4.2 Primary Mindmap (Touch Interactions)
**060.** Display interactive mindmap with main concept nodes
**061.** Make mindmap pan-able with single finger drag
**062.** Make mindmap zoom-able with pinch gesture
**063.** Color-code nodes: Grey (not viewed), Blue (current), Green (viewed)
**064.** Make nodes tappable (single tap):
  - Highlight node
  - Show bottom sheet (swipeable) with: Concept name, Brief description, "View Details" button, "Flashcards" button
**065.** Add double-tap on node to go directly into keynote mindmap
**066.** Add long-press on node for quick actions:
  - View Keynote
  - Study Flashcards
  - Bookmark
  - Add Note
**067.** Show connection lines between related nodes
**068.** Add reset zoom button (floating, bottom-left)
**069.** Add completion indicators on nodes (checkmark when explored)

### 4.3 Keynote Content - Two Modes

#### MINDMAP MODE (Nested Mindmaps)
**070.** When user taps "View Keynote" on concept, load keynote mindmap
**071.** Display breadcrumb at top: Mini-course Title > Concept Name
**072.** Show sub-concept nodes branching from main concept (touch-optimized spacing)
**073.** Make each sub-node tappable to reveal content:
  - Text content appears in expandable card below node
  - Images shown in lightbox (pinch-to-zoom)
  - Formulas displayed beautifully
**074.** Allow double-tap on sub-node to drill deeper (if node has children)
**075.** Support infinite nesting depth
**076.** Add "Back" button (top-left, large) to return to parent level or primary mindmap
**077.** Add pan and zoom gestures to keynote mindmap
**078.** Show progress indicator: Nodes explored / Total nodes

#### NORMAL MODE (Linear Reading)
**079.** When user switches to Normal Mode, convert mindmap to scrollable document
**080.** Display hierarchical headings (H1, H2, H3) matching mindmap structure
**081.** Show rich content: Text paragraphs, Images, Formulas, Lists, Examples
**082.** Add table of contents at top (collapsible, tappable links)
**083.** Add scroll progress indicator at top
**084.** Include "Switch to Mindmap" toggle button (sticky at top)
**085.** Make all content touch-friendly: Large text (min 16px), Good line spacing, Wide margins

### 4.4 Flashcards (Touch-Optimized)
**086.** When user taps "Flashcards" on concept, show flashcard deck
**087.** Display flashcard count: New, Review, Mastered
**088.** Add large "Study Now" button
**089.** Show flashcard in fullscreen with question on front
**090.** Allow tap anywhere or swipe-up gesture to flip card
**091.** Show smooth 3D flip animation to reveal answer
**092.** After viewing answer, show 4 large buttons (full-width, thumb-friendly):
  - Again (Red)
  - Hard (Orange)
  - Good (Green)
  - Easy (Blue)
**093.** Implement spaced repetition algorithm scheduling next review
**094.** Track progress: Current card X of Y
**095.** Add "Skip" button (small, top-right) to skip current card
**096.** Show session summary after completing deck:
  - Cards studied
  - Time spent
  - Next review forecast
**097.** Add "Study All Flashcards" option for entire mini-course
**098.** Display "Flashcards Due Today" on dashboard with count
**099.** Send simple notification when flashcards due (if enabled)

### 4.5 Mini-Course Completion
**100.** Mark mini-course complete when user has:
  - Viewed all main concept nodes
  - Studied flashcards at least once
  - Spent minimum time (20 minutes)
**101.** Show completion animation: "Mini-Course Complete!" with confetti
**102.** Display completion summary: Time spent, Concepts learned, Flashcards introduced
**103.** Generate completion certificate with: User name, Mini-course title, Date, Unique ID
**104.** Add "Download Certificate" button (PDF)
**105.** Update mini-course card status to "Completed" with green checkmark
**106.** Track completion in user's profile statistics

---

## 5. STUDY TOOLS (Touch-First)

### 5.1 Flashcard Review Center
**107.** Create "Review Flashcards" page accessible from dashboard
**108.** Display all due flashcards grouped by mini-course
**109.** Show count per mini-course
**110.** Add "Review All" button (large) to study all due cards
**111.** Allow tapping mini-course to review only those cards
**112.** Track daily review streak
**113.** Show calendar heatmap of review activity

### 5.2 Bookmarks (Simple)
**114.** Allow user to bookmark any mindmap node (tap bookmark icon)
**115.** Create "Bookmarks" page showing all bookmarked concepts
**116.** Display for each: Mini-course title, Concept name, Date bookmarked
**117.** Make bookmark tappable to jump directly to that concept in mindmap
**118.** Add swipe-to-delete gesture to remove bookmark

### 5.3 Notes (Simple)
**119.** Allow adding text note to any concept (tap "Add Note" in node menu)
**120.** Create "My Notes" page listing all notes
**121.** Show for each note: Mini-course, Concept, Note preview, Date
**122.** Make note tappable to view/edit full content
**123.** Add search within notes (search bar at top)
**124.** Add swipe-to-delete gesture

### 5.4 Offline Mode (Simple)
**125.** Add "Download" button on mini-course page (large icon)
**126.** Download mindmap, keynote content, flashcards, images
**127.** Show "Downloaded" badge on mini-course card
**128.** Allow full learning experience offline
**129.** Sync progress automatically when back online
**130.** Create "Downloads" page showing all downloaded mini-courses
**131.** Show storage space used
**132.** Add "Delete Download" button to free space

---

## 6. PAYMENT SYSTEM (Touch-First, Simple)

### 6.1 Purchase Flow
**133.** Add "Buy Now" button on mini-course detail page (large, prominent)
**134.** Show price clearly before purchase
**135.** Open checkout page with:
  - Mini-course title and price
  - Payment method selection (large radio buttons):
    - Card (Paystack)
    - Bank Transfer (Monnify)
    - USSD (Monnify)
**136.** For card payment: Integrate Paystack payment modal
**137.** For bank transfer: Show account details and reference number
**138.** For USSD: Show USSD code to dial
**139.** Process payment and verify via webhook
**140.** On success: Grant immediate access to mini-course
**141.** Send payment confirmation email with receipt
**142.** Show success message: "Payment successful! Start learning now"

### 6.2 Free Mini-Courses
**143.** For free mini-courses, add "Start Free" button
**144.** Grant immediate access without payment
**145.** Track free mini-course enrollment

### 6.3 Payment History (Touch-First)
**146.** Create "Payment History" page in profile
**147.** Display all transactions as cards
**148.** Show for each: Date, Mini-course title, Amount, Status, Receipt button
**149.** Make receipt tappable to download PDF
**150.** Add filter: All, Successful, Failed

### 6.4 Bulk Purchase Option (Track Bundles)
**151.** On track view, show "Buy All" button if user doesn't own all mini-courses
**152.** Calculate discounted bundle price (e.g., 10% off)
**153.** Process bulk payment for multiple mini-courses at once
**154.** Grant access to all mini-courses in bundle after payment

---

## 7. GAMIFICATION (Simple, Touch-First)

### 7.1 Streak System
**155.** Track consecutive days user completes any learning activity
**156.** Display streak count on dashboard with flame icon
**157.** Show encouraging message when streak increases
**158.** Reset to 0 if user misses a day
**159.** Add streak protection: 2 freezes per month (user can activate when about to miss day)

### 7.2 Certificates
**160.** Generate certificate automatically when mini-course completed
**161.** Show certificate with: User name, Mini-course title, Completion date, Unique ID
**162.** Add "View Certificates" page listing all earned certificates
**163.** Allow downloading each certificate as PDF (large download button)
**164.** Make certificates shareable via link

### 7.3 Simple Progress Stats
**165.** Display on profile: Total mini-courses completed, Total study time, Current streak
**166.** Show completion badges: 1st mini-course, 5th, 10th, 25th, 50th completed
**167.** Track total flashcards mastered

---

## 8. USER PROFILE & SETTINGS (Touch-First)

### 8.1 Profile Page
**168.** Display user avatar (with option to upload/change photo)
**169.** Show user info: Full name, Email, Academic level, Field of study
**170.** Display stats: Member since, Mini-courses completed, Study time, Streak
**171.** Add large "Edit Profile" button opening edit form with large inputs
**172.** Add "Change Password" option (opens form with large inputs)
**173.** Show all earned certificates in grid

### 8.2 Settings (Large Touch Targets)
**174.** Create settings page with large list items
**175.** Add notification toggle (large switch): Study reminders on/off
**176.** Add theme toggle (large buttons): Light / Dark
**177.** Add font size selector (large buttons): Small / Medium / Large
**178.** Add language selector if supporting multiple languages
**179.** Add "Delete Account" button (with confirmation dialog, large buttons)
**180.** Show app version at bottom

---

## 9. CATEGORIES & TAGS SYSTEM (Touch-First)

### 9.1 Categories
**181.** Define main subject categories: Mathematics, Physics, Chemistry, Biology, Engineering, Business, Languages, Computer Science, etc.
**182.** Allow mini-courses to be assigned to one primary category
**183.** Create category browse page with large category cards
**184.** Show mini-course count per category
**185.** Make category card tappable to see all mini-courses in that category

### 9.2 Tags System
**186.** Allow admin to add multiple tags to each mini-course (e.g., "Calculus", "Differentiation", "Chain Rule")
**187.** Create tag browse page showing all tags as tappable chips
**188.** Make tag chips large and touch-friendly (min 44px)
**189.** Allow users to filter mini-courses by tags
**190.** Show related tags on mini-course detail page
**191.** Make tags tappable to find similar mini-courses

### 9.3 Track Groupings
**192.** Allow mini-courses to belong to multiple tracks simultaneously
**193.** When displaying mini-course, show all tracks it belongs to as chips/badges
**194.** Make track badges tappable to view full track
**195.** On track page, show all mini-courses regardless of category

---

## 10. ADMIN PANEL (Touch-First for Tablet)

### 10.1 Admin Dashboard
**196.** Create admin login page (separate from user login)
**197.** Display admin dashboard with cards showing:
  - Total users
  - Total mini-courses
  - Total tracks
  - Revenue this month
  - Recent registrations
  - Recent purchases
**198.** Make all cards tappable to drill into details
**199.** Use large buttons and touch targets throughout admin panel

### 10.2 User Management
**200.** Create user list page with search bar (large input)
**201.** Display users as cards with: Name, Email, Registration date, Mini-courses owned
**202.** Make user card tappable to view details
**203.** Add user detail page showing: Profile info, Purchase history, Learning progress
**204.** Add admin actions (large buttons):
  - Reset password
  - Grant free access to mini-course
  - Suspend account
  - Delete account

### 10.3 Mini-Course Management
**205.** Create mini-course list page showing all mini-courses
**206.** Display each as card with: Title, Category, Price, Status (Published/Draft)
**207.** Add large "Create New Mini-Course" button at top
**208.** Build mini-course creation form with large inputs:
  - Title
  - Description (textarea)
  - Duration estimate
  - Category (dropdown)
  - Tags (multi-select or comma-separated input)
  - Price (number input or "Free" checkbox)
  - Difficulty level (dropdown)
  - Cover image upload
**209.** Add "Save as Draft" and "Publish" buttons (large)
**210.** Allow editing mini-course details (tap card, opens edit form)
**211.** Allow deleting mini-course (with confirmation dialog)
**212.** Show which tracks mini-course belongs to
**213.** Allow adding mini-course to multiple tracks (multi-select)

### 10.4 Track Management
**214.** Create track list page showing all tracks
**215.** Display each track as card with: Code, Title, Mini-course count
**216.** Add large "Create New Track" button
**217.** Build track creation form with large inputs:
  - Track code (e.g., MTS101)
  - Track title
  - Description
  - Subject category
  - Academic level
**218.** Add track to mini-course assignment interface:
  - Show all mini-courses with checkboxes (large)
  - Select which mini-courses belong to track
  - Save assignments
**219.** Allow editing and deleting tracks

### 10.5 Content Creation (Touch-Friendly for Tablet)

#### Mindmap Builder
**220.** Create visual mindmap builder tool
**221.** Add node creation button (large, floating)
**222.** Allow dragging nodes to position (touch drag)
**223.** Add connection lines between nodes (draw with touch)
**224.** Make nodes tappable to edit:
  - Node label
  - Node color
  - Node content (text/image)
**225.** Add toolbar with large buttons: Add node, Delete node, Preview, Save
**226.** Allow creating keynote mindmaps for each concept node
**227.** Support infinite nesting (add child nodes to any node)
**228.** Add preview mode showing mindmap as student sees it

#### Normal Mode Content Editor
**229.** Create rich text editor with large formatting buttons:
  - Headings (H1, H2, H3)
  - Bold, Italic
  - Lists (bullet, numbered)
  - Insert image
  - Insert formula
**230.** Auto-convert heading structure to mindmap hierarchy
**231.** Add preview toggle to see both mindmap and normal mode views
**232.** Save content structure to support both modes

#### Flashcard Creator
**233.** Create flashcard creation interface for each concept
**234.** Show simple form: Question (front), Answer (back), Hint (optional)
**235.** Add large "Add Card" button
**236.** Display list of created cards with edit/delete options (large buttons)
**237.** Support bulk CSV import: Upload CSV with Question, Answer, Hint columns
**238.** Add preview button to test flashcards as student sees them

### 10.6 Payment Management
**239.** Display all transactions in list view (large cards)
**240.** Show for each: Date, User name, Mini-course, Amount, Status, Payment method
**241.** Add filter options (large tabs): All, Successful, Failed, Pending
**242.** Add date range filter (large date pickers)
**243.** Show revenue summary: Today, This week, This month, All time
**244.** Add manual refund button (with confirmation, large buttons)
**245.** Generate downloadable revenue reports (CSV/PDF)

### 10.7 Category & Tag Management
**246.** Create category management page
**247.** Display all categories with mini-course count
**248.** Add large "Add Category" button
**249.** Allow editing and deleting categories (large buttons)
**250.** Create tag management page showing all tags
**251.** Add "Add Tag" button (large)
**252.** Show which mini-courses use each tag
**253.** Allow editing and deleting tags (with reassignment prompt)

### 10.8 Content Publishing
**254.** Add "Publish" button on mini-course edit page (large, prominent)
**255.** Show published status clearly (Published/Draft badge)
**256.** Add "Unpublish" option to hide mini-course temporarily
**257.** Only published mini-courses visible to users

---

## 11. NOTIFICATIONS (Simple)

### 11.1 Email Notifications
**258.** Send welcome email after registration
**259.** Send payment confirmation email with receipt after purchase
**260.** Send study reminder if user hasn't studied in 3 days (optional, user setting)
**261.** Send flashcard review reminder when cards due

### 11.2 In-App Notifications
**262.** Show notification badge on dashboard if flashcards due
**263.** Display simple notification list (if needed)

---

## 12. SUPPORT & HELP (Touch-First)

### 12.1 Help Center
**264.** Create FAQ page with expandable questions (large touch targets)
**265.** Add "Contact Support" button opening form with large inputs:
  - Name
  - Email
  - Subject
  - Message (textarea)
**266.** Send support messages to admin email
**267.** Create "How to Use" guide with screenshots and simple instructions

### 12.2 Feedback
**268.** Add "Send Feedback" button in profile menu
**269.** Create feedback form (large inputs): Feedback type, Message
**270.** Save feedback for admin review

---

## 13. TECHNICAL ESSENTIALS

### 13.1 Mobile/Touch-First Design
**271.** Design all pages for mobile screens first (320px - 480px width)
**272.** Use responsive design for tablet and desktop
**273.** Ensure all buttons minimum 44px height for easy tapping
**274.** Use adequate spacing between touch targets (min 8px)
**275.** Optimize for thumb reach: Bottom navigation, large buttons in lower half
**276.** Support both portrait and landscape orientations
**277.** Add pull-to-refresh on list pages

### 13.2 Performance
**278.** Optimize and compress all images
**279.** Lazy load images below fold
**280.** Keep mindmap rendering smooth at 60fps
**281.** Cache downloaded mini-courses locally
**282.** Use skeleton screens while content loads
**283.** Progressive loading: Critical content first

### 13.3 Data & Sync
**284.** Store user progress: Nodes viewed, Flashcard intervals, Study time
**285.** Sync progress across devices when user logs in
**286.** Handle offline-to-online sync without data loss
**287.** Backup user data regularly

### 13.4 Security
**288.** Hash passwords before storing
**289.** Use HTTPS for all communications
**290.** Validate all user inputs
**291.** Secure payment via Monnify/Paystack (no card storage)
**292.** Implement session tokens with expiry
**293.** Add CSRF protection

### 13.5 Accessibility
**294.** Ensure sufficient color contrast
**295.** Add alt text to images
**296.** Support keyboard navigation where applicable
**297.** Make font size adjustable
**298.** Test with screen readers

---

## 14. LAUNCH CHECKLIST

### 14.1 Pre-Launch
**299.** Test all user flows on mobile devices (iOS and Android)
**300.** Test payment processing with small test amounts
**301.** Create at least 10 complete mini-courses with content
**302.** Create at least 3 tracks with mini-courses assigned
**303.** Write Terms of Service and Privacy Policy
**304.** Set up support email
**305.** Test offline functionality thoroughly
**306.** Test touch interactions on actual mobile devices

### 14.2 Launch
**307.** Deploy to production server
**308.** Monitor for errors
**309.** Track sign-ups and purchases
**310.** Respond to user feedback

### 14.3 Post-Launch
**311.** Fix critical bugs immediately
**312.** Add more mini-courses based on demand
**313.** Monitor payment success rates
**314.** Track user engagement and completion rates

---

# أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ
# بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ