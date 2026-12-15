# Digital Showroom — E-Commerce Admin Dashboard

A clean, responsive, API-ready e-commerce admin dashboard and storefront builder built with **Next.js (App Router, JavaScript)**, **Tailwind CSS**, **shadcn/ui**, **TanStack Query**, **Axios**, and **Zustand**.

## Folder Structure

```text
src/
  app/
    layout.js                 # Inter font + QueryProvider + Toaster
    page.js                   # Redirects to /orders
    (dashboard)/
      layout.js               # DashboardLayout (Sidebar + MobileSidebar + Topbar)
      orders/page.js
      home/page.js
      catalog/
        products/page.js
        collections/page.js
        reviews/page.js
        wishlists/page.js
      grow/page.js
      utilities/page.js
      website/
        templates/page.js
        pages/page.js
        customize/page.js
      ecommerce/page.js
      marketing/page.js
      customers/page.js
      settings/page.js
  components/
    ui/                       # shadcn/ui primitives
    layout/                   # Sidebar, SidebarItem, MobileSidebar, PageHeader, PageShell
    common/                   # StatCard, DataTable, TableToolbar, Pagination, StatusBadge, etc.
    website-builder/          # TemplateCard, SectionList, SectionEditor, LivePreview, ThemeSettings, sections/
  config/
    navigation.js             # Single source of truth for sidebar tabs
  hooks/                      # TanStack Query hooks + useTableState
  services/                   # Axios instance (api.js) + per-module service functions
  store/                      # Zustand stores (sidebar + website builder)
  mock/                       # Dummy datasets per module
  lib/                        # utils.js, formatters.js, mockHelpers.js
  providers/                  # QueryProvider.js
```

## Architecture & Data Flow

All data fetching follows one strict pipeline:

```text
Page -> Custom Hook (TanStack Query) -> Service Function -> Axios Instance -> (Mock Data OR Real API)
```

Pages never import from `src/mock/*` directly.

## Switching from Mock Data to Real API

1. Open `.env.local`:
   ```env
   NEXT_PUBLIC_USE_MOCK=false
   NEXT_PUBLIC_API_BASE_URL=https://api.yourstore.com/v1
   ```
2. Each service file in `src/services/*.service.js` already checks `process.env.NEXT_PUBLIC_USE_MOCK === "true"` and falls back to `api.get(...)` / `api.post(...)` / `api.put(...)` / `api.delete(...)`.
3. Update only the endpoint paths or response mapping in `src/services/*.service.js` if your backend schema differs. Pages and UI components require zero changes.

## How to Add a New Page in 4 Steps

1. **Mock (`src/mock/myModule.js`)**: Export realistic dummy data (`{ data: [...], meta: { total, page, limit } }`).
2. **Service (`src/services/myModule.service.js`)**: Export async functions checking `NEXT_PUBLIC_USE_MOCK === "true"` with `mockDelay()`, otherwise calling `api.get(...)`.
3. **Hook (`src/hooks/useMyModule.js`)**: Wrap `useQuery` / `useMutation` with clear `queryKey`s.
4. **Page (`src/app/(dashboard)/my-module/page.js`)**: Compose `PageShell`, `PageHeader`, `StatCardGrid`, `TableToolbar`, `DataTable`, and `Pagination`, and register the route in `src/config/navigation.js`.

## Running Locally

```bash
npm install
npm run dev
```
