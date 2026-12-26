# Unified System Request workspace

The former Sparepart dashboard was a local fixture view. Its working metrics, status filters, search, order details, language copy, and theme controls now live inside System Request. Its old notification, create order, export, and pagination buttons had no implementation. No backend integration or permissions existed for parts orders, and none have been invented during this migration. The fixture records and KPI values are preserved. Tab counts now reflect available records, and local pagination works.

## Structure

```text
src/
  components/ui/       Button, Controls, DataTable, Dropdown, Modal, Pagination
  components/Modals/   Existing shipment detail and update forms
  config/navigation.ts
  layouts/DashboardLayout.tsx
  pages/system-request/
    dashboard/        Request page and typed column configuration
    parts/            Migrated fixture-backed parts orders
  styles/workspace.css
  hooks/              Existing shipment query hooks
  services/           Existing shared HTTP and shipment operations
```

The layout module owns navigation, responsive collapse, theme, language, and one toast instance. Nested routes render through `Outlet`. `/system-request/dashboard` uses the existing shipment operations; `/system-request/parts` contains parts orders. `/sparepart/*` redirects to the parts feature. Public request form routes retain their existing URLs.

The table module puts dynamic rendering, sorting, optional controlled selection, loading, empty/error presentation, actions, and footer composition behind one typed interface. Two domains use the same seam. Its depth keeps table interaction fixes local while domain columns and operations remain with each feature. The dropdown module owns portal positioning, viewport clamping, outside clicks, arrow navigation, Escape handling, and focus restoration. Bootstrap remains the modal adapter for focus trapping and backdrop behavior.

The original slate surfaces, blue controls, border radii, typography scale, and card spacing are retained. Responsive tables scroll inside their frame. Controls have visible focus rings and reduced motion support. Marketing-page hero and animation recipes from the design skill do not apply to this operational dashboard brief.

Shipment search and pagination remain server-backed. Shipment status filtering and sorting operate on the current page because the existing endpoint accepts only page and search. Parts filtering and pagination operate on the fixture records. The language selector retains the existing partial translation of parts copy; shipment copy is English. Theme and language are session UI state. Parts KPI values remain fixture values and are not live warehouse totals.

Created: shared UI modules and tests, layout, navigation config, feature pages, workspace stylesheet, and this document. Modified: App routes and smoke tests. Removed after successful smoke validation: `src/pages/Dashboard.tsx` and `src/pages/SparepartDashboard.tsx`. Shared HTTP, request hooks, models, forms, and backend endpoints are retained.

Validation: `npm run test`, `npm run lint`, `npm run build`, and `npm run smoke`. Smoke uses mocked API responses and checks public forms, submission locks, shipment CRUD/search/export, legacy redirect, parts filters/details, and overflow at 1440, 1024, 768, and 390 pixels. Production API availability and backend permissions require separate integration validation.
