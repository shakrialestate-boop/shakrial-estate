## 2026-12-04: Client setup, shared components, landing page

### Done
- Vite + React 18 + React Router + Tailwind 3 (theme replaced by tokens v0.2, treated as approved)
- Shared components, landing page, pinned GSAP tower hero (foundation, grey structure, finishing)
- Static hero below 1024px and under reduced motion
- Forms and enquiry buttons open wa.me; nothing is stored
- Mock content in one file

### Files (all under client/)
Root:
- package.json, package-lock.json, vite.config.js, tailwind.config.js, postcss.config.js
- index.html, README.md, .env.example, .gitignore
- public/logo.png
- scripts/check-tokens.js

src/:
- main.jsx, App.jsx
- styles/tokens.css, styles/index.css
- data/mockData.js
- lib/whatsapp.js, lib/cx.js
- hooks/useMediaQuery.js, hooks/useScrolled.js, hooks/useScrollToHash.js
- pages/Landing.jsx, pages/About.jsx, pages/Contact.jsx, pages/Placeholder.jsx

src/components/:
- ui/Button.jsx, Card.jsx, Section.jsx, SectionHeading.jsx, Badge.jsx, Field.jsx, Icon.jsx
- layout/Layout.jsx, Navbar.jsx, Footer.jsx, Logo.jsx, PageHero.jsx
- cards/StatCard.jsx, StepCard.jsx, PropertyCard.jsx, ProjectCard.jsx, CardMedia.jsx
- home/HomeHero.jsx, HeroCopy.jsx, LoopArt.jsx, buildTimeline.js, FeaturedProperties.jsx,
  ProjectsSection.jsx, BannerCard.jsx, WhyChooseUs.jsx, ContactPanel.jsx
- art/BuildScene.jsx, art/Scene.jsx

### Run (from client/)
    npm install
    cp .env.example .env.local    # preview only, all-zero test number
    npm run dev
    npm run check:tokens
    npm run build && npm run preview

### Broken
- Team nav link goes to /about#team, but About has no #team section yet.
- Likely, from reading the code: on /about, both About and Team get aria-current="page"
  (NavLink falls back to "page" when passed undefined).

### Skipped / not built
- Server: Express, Mongoose, Zod, JWT, multer, sharp, Cloudinary
- Admin panel (/admin is a placeholder), chatbot, floating WhatsApp/chat buttons,
  announcement bar, mobile action bar
- Properties, Projects, Services, Sell/Rent, FAQs, Privacy: placeholder pages
- Payment plans page: no route
- About: hero and stats only (no owner message, team, offices, partners)
- Per-page titles and sharing image

### Waiting on content
- WhatsApp number: empty, so WhatsApp buttons and the form are hidden without .env.local
- Phone, email, office locations, project locations: empty and hidden
- Property cards are samples with [bracketed] placeholders; "Price on Call" is from the design
- Real photos: SVG illustrations stand in
- Copy written during the build, needs approval: three hero step descriptions,
  "From foundation to finishing", "This opens WhatsApp with your message ready to send.",
  form error messages, WhatsApp message texts

### Verification
- Clean install, production build and token check passed
- Chromium: no horizontal overflow at 360, 390, 768, 1024, 1920; no console errors in the
  full run; pin removed/restored on resize; reduced motion shows static hero;
  form produces the expected wa.me URL
- Last change (contact illustration fit) came after the full run; rechecked with a
  screenshot, the #contact link, build and token check
- Not tested: Safari, Firefox, real devices, screen reader, keyboard pass of the mobile menu,
  Lighthouse, GSAP-failure fallback, text contrast over PageHero art

### Limits
- check:tokens scans only .js/.jsx in src for raw colours, arbitrary values and inline styles.
  It does not catch every off-token choice.
- index.css holds a few literals (focus ring 2px, mask gradient); SVG art uses its own
  drawing coordinates; some layout uses Tailwind fractions and rotation.
## 2026-12-04: Full project (server, admin, all pages, chatbot)

### Done
- Started from your `client - Copy` folder; kept your changes (static hero without GSAP,
  compact contact form with "Inquire", Home nav link)
- Server: Express, Mongoose, Zod, JWT in an httpOnly SameSite=Strict cookie, login rate limit,
  Helmet, same-origin check on writes, multer + sharp (WebP, max 2000px) + Cloudinary,
  local upload fallback for development, removed files deleted on save
- Models: Property (auto ID SH-1001...), Project, TeamMember, Service, Faq, Partner,
  Announcement, Settings, Admin. No leads, analytics or financials stored.
- Admin panel (/admin): login, dashboard with launch warnings, list/add/edit/delete for all
  content, photo upload and ordering (max 8), brochure PDF, settings, password change
- Public pages: Home, Properties, Property detail, Projects, Project detail, Payment Plans,
  Services, About (stats, owner message, team with city tabs, offices, partners), Contact,
  Sell or Rent Out, FAQs, Privacy, 404
- Rule-based chat assistant: searches listings, project payment plans, contact info, FAQs,
  then collects name and number and opens WhatsApp
- Announcement bar; header height measured so heroes never sit under it
- Seed: admin + client-form facts; three projects as drafts; Eelum Builders; services from
  the layouts' wording. `seed:demo` adds 12 SAMPLE listings.
- Fixed from last time: Team link (About now has #team; link hidden when no team),
  double aria-current

### Files
New: root `package.json`, `README.md`, `.gitignore`; all of `server/`;
client `src/admin/*`, `src/components/chat/ChatBot.jsx`, `src/data/content.js`,
`src/data/SiteData.jsx`, `src/lib/{api,chatbot,listings,links}.js`, `src/hooks/useContact.js`,
`src/pages/{Properties,PropertyDetail,Projects,ProjectDetail,PaymentPlans,Services,Sell,Faqs,Privacy,NotFound}.jsx`,
layout `AnnouncementBar`, `CtaPanel`, `WhatsAppFab`, `MobileActionBar`, cards `TeamCard`, `OfficeCard`,
`BannerCard` (moved to cards/), ui `Chip`, `Select`, `Gallery`, `FactTile`, `FeatureList`.
Removed: `src/data/mockData.js`, `src/pages/Placeholder.jsx`.

### Verification
- `npm test`: 11 API tests against real MongoDB (auth, cookie flags, cross-site block,
  validation, 8-photo and 10-FAQ limits, project publish rule, upload to WebP, file cleanup,
  password change logs out other sessions) and 9 client logic tests (filters, sorting, chatbot)
- Browser run (Chromium): admin login, settings, property with 3 photos, project with PDF,
  team, FAQ, announcement; then the public pages, WhatsApp texts (title, ID, link),
  chatbot lead, mobile Call/WhatsApp bar, built site served by Express with its CSP
- No horizontal overflow at 360, 768, 1024, 1920 on 12 pages after one fix (admin table)

### Not tested
- Real Cloudinary uploads and deletes (no keys here; local fallback tested instead)
- Deployment on a real host, MongoDB Atlas, HTTPS cookie
- Safari, Firefox, real phones, screen reader

### Known issues
- `npm run check:tokens` flags 5 lines in `components/home/ContactPanel.jsx`: the arbitrary
  sizes from your compact form (w-[80%], h-[36px], pt-[70px]...). Left as you wrote them.
- Photos uploaded and then abandoned (form not saved) stay in storage.
- Login rate limit is in memory: resets when the server restarts; per instance.
- Pinned GSAP hero is gone (your version); `gsap` removed from dependencies.

### Waiting on the client
- WhatsApp number, phone, emails, offices, socials (forms stay hidden until the WhatsApp number is set)
- Real listings and photos; project prices or payment plans, locations, status, brochures
- Team, owner message, FAQs; review of the draft privacy text and seeded service descriptions

## 2026-12-04 (evening): Design round 2

### Done
- Smaller type: new `title` size for property, project and team names; h1/h2/h3 smaller on
  mobile. Prices shown portal-style ("PKR 3.95 Crore"), price first on cards, following the
  Zameen listing order (price, location, beds, baths, area, title).
- Mobile: compact row cards (photo left) for properties and projects; filters and chips scroll
  sideways; How It Works in 2 columns; menu drops down from the top, square, swipe up to close.
- Accent colours (red, yellow, green, blue) as text and icon colours: section labels, icons,
  prices, stats, footer headings. Contrast checked (all 4.5:1 or better on white and surface).
- Playful icons: icon chips on Why Choose Us and Services, tilted photo fan with a
  "Right for you" badge, shield with checked people on rings, coloured feature icons.
- Hero: your two villa photos in a framed composition with fact chips (Since 2002,
  Islamabad & Rawalpindi, Buy · Sell · Rent · Build). The tower illustration moved next to the
  foundation-to-finishing steps.
- Team page (/team) in the navbar and footer; About shows 4 members and "Meet the whole team".
- Chat assistant: square, white, colourful options, "Question 2 of 4" progress. Asks 3-4
  questions (buy/rent, type, city, budget; or project, goal, timeline, topic) before showing
  matches. Typed budgets like "under 3 crore" work. Swipe down to close on mobile.
- Admin: square, white, CRM look with a colour per section, status pills (Live, Hidden,
  Sample, Featured, Needs price), command menu (Ctrl/⌘+K), shortcuts (N, /, Ctrl/⌘+S) with
  hints, skeleton loaders, Live switch that updates at once and rolls back if refused,
  delete with 6-second Undo toast, delete button in the edit form, recent properties list.
- Footer Admin link moved left; footer padded so floating buttons never cover it.
- Also: stale-while-revalidate site data (cached copy shows at once, refreshed in the
  background and when you return to the tab), page skeleton on first visit, blurhash
  placeholders (made on upload), view transitions between pages, safe-area insets, tabular
  numbers, balanced headings, continuous corners where supported.
- Server: PATCH route for single-field updates (still fully validated); uploads return a blurhash.
- Budget filter on the Properties page.

### Verification
- 12 API tests and 14 client logic tests pass (new: chat question flows, budgets, amounts,
  PATCH rule).
- Browser run: Ctrl+S save, photo upload, optimistic Live switch rolled back by the
  "price or payment plan" rule, delete + undo, delete committed after 6 s, command menu search,
  N shortcut, cached reload, budget filter, team page and city tabs, chat shows nothing before
  3 answers, mobile top menu opens and closes, mobile Call/WhatsApp bar. No overflow at 360,
  768, 1024, 1920 on 10 pages. No console errors.

### Not done or not tested
- Swipe gestures tested only by code review and desktop emulation, not on a real phone.
- View transitions and squircle corners only show in browsers that support them
  (Chrome/Edge; others get the plain version).
- Hero photos are low resolution placeholders.
- Your compact contact form still has 5 one-off sizes (check:tokens). I changed one: the
  submit button is now full width on mobile so longer labels fit.
- Zameen research: I could read its listing order, not its fonts; Poppins stays.
