# Frontend Guideline Document for lshs-library-admin

## 1. Frontend Architecture

**Framework and Libraries**
- We use **Next.js** (App Router) as our frontend framework. It gives us:
  - File-based routing: each folder and file under `app/` becomes a URL route.
  - Server-Side Rendering (SSR), Static Site Generation (SSG), and Incremental Static Regeneration (ISR) out of the box.
- The entire UI is written in **TypeScript** (`.tsx` files). This ensures we catch type errors early and makes the code easier to maintain.
- For backend-like features (authentication), we use **Next.js API Routes**. That means we can write server code alongside our pages without running a separate server.

**Scalability, Maintainability, Performance**
- **Scalability**: The file-based structure keeps features isolated (sign-in, sign-up, dashboard). As the app grows, new pages or API routes simply live in their own folders.
- **Maintainability**: TypeScript and feature-by-feature folders make it easy to understand and update code. Common layouts and styles live in one place (`layout.tsx`, `globals.css`, `theme.css`).
- **Performance**: Next.js automatically splits code per page, so users only download what they need. SSR/SSG options let us deliver HTML ready for the browser, reducing load times.

## 2. Design Principles

**Key Principles**
- **Usability**: Simple, clear forms (sign-in, sign-up) and a clean dashboard layout help users get tasks done without confusion.
- **Accessibility**: We use semantic HTML (proper `<button>`, `<form>`, `<label>` tags), ensure keyboard navigation, and maintain good color contrast.
- **Responsiveness**: The layout adapts to different screen sizes—from desktop admin consoles to tablets.

**Applying These Principles**
- Forms have clear labels and error messages.
- Buttons and links are easily clickable and have focus states for keyboard users.
- The dashboard’s sidebar and content area rearrange or collapse on smaller screens.

## 3. Styling and Theming

**Styling Approach**
- We currently use **global CSS** files (`globals.css`, `theme.css`) to set base styles, typography, spacing, and color variables.
- We follow a simple **BEM-inspired naming** convention in these files to keep class names clear (e.g., `.dashboard__header`, `.form__input`).

**Theming**
- All colors and design tokens live in `theme.css` as CSS variables (`--color-primary`, `--color-background`, etc.).
- To switch themes (light/dark) in the future, we’ll toggle a root class (e.g., `<html class="dark">`) and redefine those variables in a `.dark` block.

**Visual Style**
- **Look & Feel**: Flat, modern design with clean lines, minimal shadows, and straightforward iconography.
- **Color Palette**:
  - Primary: #2C3E50 (dark slate blue)
  - Secondary: #18BC9C (teal)
  - Background: #ECF0F1 (light gray)
  - Surface (cards/panels): #FFFFFF (white)
  - Text: #2C3E50 (for headings), #4A4A4A (for body text)
  - Error: #E74C3C (red)
- **Font**: "Inter", a clean sans-serif font. We include it via Google Fonts in `layout.tsx`.

## 4. Component Structure

**Organization**
- Feature directories under `app/`: each has its own `layout.tsx` and `page.tsx`. E.g., `app/sign-in/`, `app/dashboard/`.
- A future `components/` folder can hold shared UI pieces (buttons, form controls, cards).

**Reusability**
- We build small, focused components (e.g., `<TextInput>`, `<Button>`, `<Card>`). Each does one thing and can be styled via props or CSS classes.

**Why Component-Based?**
- **Maintenance**: Fix or enhance one component, and every place it’s used updates automatically.
- **Consistency**: Shared components ensure the app looks and behaves the same everywhere.

## 5. State Management

**Current Approach**
- **Local State**: React’s `useState` for component-level state (like form inputs or toggles).
- **Context API**: A simple React Context for global state such as authenticated user info.

**Sharing State**
- We wrap the app in an `AuthProvider` (in `layout.tsx`) so any component can access user data and login/logout methods.

**Future Considerations**
- If the app grows, we can introduce **Zustand** or **Redux Toolkit** for more structured state handling (dashboard filters, large data sets, etc.).

## 6. Routing and Navigation

**Routing**
- We rely on Next.js’ **App Router**. Any folder/file under `app/` becomes a route:
  - `app/page.tsx` → `/`
  - `app/sign-in/page.tsx` → `/sign-in`
  - `app/dashboard/page.tsx` → `/dashboard`
- Nested `layout.tsx` files create persistent UI shells (e.g., a dashboard sidebar that never unmounts when navigating between dashboard pages).

**Navigation**
- A top nav or sidebar (defined in the root `layout.tsx` or the dashboard’s `layout.tsx`) lets users move between pages.
- We use Next.js’ `<Link>` component for fast client-side transitions.

## 7. Performance Optimization

**Built-In Next.js Features**
- **Automatic Code Splitting**: Pages load only the code they need.
- **Image Optimization**: If we add Next.js `<Image>`, it serves optimized images by default.

**Additional Strategies**
- **Dynamic Imports**: Load heavy components (charts, editors) only when needed using `next/dynamic`.
- **Lazy Loading**: Defer non-critical CSS or large libraries until after the main UI loads.
- **Asset Minification**: Let Next.js handle JS/CSS minification; we keep CSS files clean to avoid bloat.

## 8. Testing and Quality Assurance

**Unit Tests**
- **Jest** + **React Testing Library** for testing individual components and utilities.

**Integration Tests**
- Test component interactions and API mocks using **MSW** (Mock Service Worker) with Jest.

**End-to-End (E2E) Tests**
- **Cypress** or **Playwright** for full user flows: sign-in, navigating the dashboard, error states.

**Continuous Quality**
- Run tests on every pull request (GitHub Actions).
- Linting: **ESLint** with TypeScript rules.
- Formatting: **Prettier** for consistent code style.

## 9. Conclusion and Overall Frontend Summary

Our frontend setup for **lshs-library-admin** combines the power of Next.js with TypeScript to deliver a fast, maintainable, and scalable admin interface. We rely on:
- File-based routing and API routes for a seamless full-stack feel.
- Component-based UI with clear design principles (usability, accessibility, responsiveness).
- A flat, modern look driven by global CSS variables and a simple BEM convention.
- Built-in performance optimizations and a clear path for more as the project grows.
- A testing strategy that safeguards quality at every step.

This document should guide any developer—technical or not—through how the frontend is set up, why we made these choices, and how to continue working effectively on this codebase.