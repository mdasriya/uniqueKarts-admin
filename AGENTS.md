# AGENTS.md — Admin Panel (Atelier Admin Console)

> Application-specific conventions for `ecommerce-admin/`.  
> Read both this file and the root `AGENTS.md` before making changes.  
> Detailed context: `docs/ADMIN_PANEL_DEEP_DIVE.md`, `docs/PROJECT_OVERVIEW.md`, `docs/COMPLETE_PROJECT_STRUCTURE.md`, `docs/API_CONTRACTS.md`, `docs/IMPLEMENTATION_STATUS.md`, `docs/KNOWN_ISSUES_AND_TECHNICAL_DEBT.md`.

---

## 1. Application Identity

| Attribute | Value |
|-----------|-------|
| Path | `ecommerce-admin/` |
| Entry point | `src/main.tsx` |
| Tech stack | React 19 + Vite 6 + Tailwind CSS v4 + React Router 7 + TypeScript 5.x |
| State | Local React state + `useAuth` context (localStorage `access_token` + `user`) |
| API | `apiClient.ts` (fetch, Bearer token from localStorage, `VITE_API_BASE_URL || http://localhost:8000`) |
| Git repo | No |

**Do not reference a `server/` backend.** The backend is `fastapi-image-upload/`.

---

## 2. Integration Status (read before touching)

| Feature | Status | Evidence |
|---------|--------|----------|
| Auth (login/logout/me) | REAL | `authService` → `POST /auth/login` etc. (Bearer localStorage) |
| Product CRUD | REAL | `productService` → `/admin/products/*` |
| Category CRUD | REAL | `categoryService` → `/categories/*` |
| Orders | MOCK | `ORDERS` mock data, local filtering, CSV export |
| Users | MOCK | `USERS` mock data, local filtering/sorting |
| Dashboard | MOCK | `@/data/dashboard` mock metrics |
| Settings | LOCAL STATE | `setTimeout` fake save, no API |
| Admin Users | NOT IMPLEMENTED | `/admin-users` → `ComingSoon` stub |
| Role-based access control | NOT IMPLEMENTED | `AppLayout` checks `isAuthenticated` only |

**Never add more mock features.** If a backend endpoint doesn't exist, mark the feature as NOT IMPLEMENTED rather than building local-state-only UI.

---

## 3. Conventions

### Entry & routing
- Entry: `src/main.tsx` → `src/App.tsx` (BrowserRouter + AuthProvider + route registry)
- Layout: `src/components/layout/AppLayout.tsx` (Sidebar + Header + Outlet, auth guard)
- Routes: `/login`, `/` (Dashboard), `/about`, `/products`, `/categories`, `/orders`, `/users`, `/settings`, `/admin-users` (ComingSoon)
- Alias `@/` → `src` (configured in `vite.config.ts`)

### Authentication
- `useAuth.tsx` — AuthContext/Provider; reads `access_token` + `user` from localStorage on init
- `authService.ts` — `login()` → `POST /auth/login`, `logout()` → `POST /auth/logout`, `getMe()` → `GET /auth/me`
- `apiClient.ts` — fetch-based; `Authorization: Bearer <token>` from localStorage; 401 clears localStorage + redirects to `/login`
- No refresh-token rotation on admin side
- No role-based route guards (any authenticated user reaches all routes — known gap H4)

### API client
- `src/lib/apiClient.ts` — fetch-based `ApiClient`; response envelope `{ success, message, data, meta, errors }`
- Base URL: `import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'`
- **Do not create parallel HTTP clients.** Reuse `apiClient`.

### UI components (shadcn-style)
- `components/ui/button.tsx` — cva variants (default/destructive/outline/secondary/ghost/link)
- `components/ui/input.tsx` — shadcn Input
- `components/ui/label.tsx` — shadcn Label (radix)
- `components/ui/card.tsx` — shadcn Card primitives
- `cn()` utility: `src/lib/utils.ts` (clsx + tailwind-merge)

### File naming
- Pages: `features/<domain>/<Domain>Page.tsx` or `pages/<Page>.tsx`
- Components: `features/<domain>/components/*.tsx`
- Services: `features/<domain>/services/<domain>Service.ts`
- Types: `features/<domain>/types/*.types.ts`
- Data/mocks: `features/<domain>/data/*.data.ts`

### Styling
- Tailwind CSS v4 via `@tailwindcss/vite` plugin
- Design tokens in `src/index.css` `@theme` block (surface/primary/on-surface)
- Font: Inter
- Currency: `€` (Euro)

---

## 4. Mandatory Rules for This App

1. **Match existing file-naming and directory conventions.**
2. **Reuse `apiClient` for all API calls; do not create parallel HTTP clients.**
3. **Reuse existing tables, forms, drawers, dialogs, and notifications.**
4. **Handle permissions and validation.**
5. **Keep the admin design consistent (shadcn-style components, design tokens).**
6. **Ensure CRUD operations work end to end.**
7. **Handle loading, error, empty, and success states.**
8. **Avoid `any` unless justified.**
9. **Do not mock a real feature.** If no backend endpoint exists, mark NOT IMPLEMENTED.
10. **Preserve soft-delete semantics:** filter `is_deleted == false` on categories, `deleted_at IS NULL` on products.
11. **No shared types package with customer frontend or backend.** Align TypeScript interfaces with backend Pydantic schemas carefully.
12. **Admin currently lacks role-based route guards.** Add role checks where sensitive (known gap H4).

---

## 5. Before You Start Any Task

- [ ] Read `docs/ADMIN_PANEL_DEEP_DIVE.md`
- [ ] Check `docs/IMPLEMENTATION_STATUS.md` — is the feature already implemented?
- [ ] Check `docs/KNOWN_ISSUES_AND_TECHNICAL_DEBT.md` — are there known issues?
- [ ] Read the actual source files (do not rely on folder names)
- [ ] Verify admin → API → backend integration for the feature
- [ ] Plan exact files to change before editing

---

## 6. Verification Commands

| Check | Command |
|-------|---------|
| Build | `npm run build` |
| Typecheck | `tsc --noEmit` |
| Test | None configured — check before adding |
