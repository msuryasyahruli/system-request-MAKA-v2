# DESIGN.md

System architecture and visual design spec for **Maka Logistic** (`makalogistic` / `system-request-MAKA-v2`). For API contract, enums, conventions, and bug catalog, see `AGENTS.md`.

## 1. Product Overview & User Flows

Internal web portal for submitting and tracking part pickup and delivery requests.

- **Requester (Pickup)**: `/` redirects to `/request` → **Request Pickup** (`/request/pickup-part-import`) → fills shipment form, attaches import document → submits to API → sees confirmation state.
- **Requester (Delivery)**: `/` redirects to `/request` → **Request Delivery** (`/request/delivery-part`) → fills form. Submission is currently unavailable because the submit button is commented out and `disabled` (`src/pages/Delivery.tsx:301`).
- **Operator**: `/system-request/dashboard` → searches, paginates, opens `Detail`/`Update`/`Delete` modals, exports the current table page to `request-report.xlsx`.

## 2. Architecture

Source follows a Vite + React structure: screens in `src/pages`, reusable UI in `src/components`, static source assets and fixture data in `src/assets`, and HTTP integration in `src/services/api.ts`. `src/App.tsx` owns routing and imports `src/App.css`; `src/main.tsx` mounts the app and imports global `src/index.css`. Optional hooks, context, utils, and public folders are added when needed. The sparepart dashboard uses `/sparepart/dashboard`. Line numbers below are historical references.

Client-side React 18 SPA bundled with Vite 6, routed with `react-router-dom` v7 (`BrowserRouter`), deployed with Vercel SPA fallback (`vercel.json`: `/(.*)` → `/`).

```mermaid
flowchart LR
  User["User / Operator"] --> Router["BrowserRouter + App"]
  Router --> Root["/ (Navigate -> /request)"]
  Router --> Request["Request (/request)"]
  Router --> Pickup["Pickup (/request/pickup-part-import)"]
  Router --> Delivery["Delivery (/request/delivery-part)"]
  Router --> Dashboard["Dashboard (/system-request/dashboard)"]
  Pickup --> Chrome["NavigationBar + Footer + ToastAlert"]
  Delivery --> Chrome
  Dashboard --> Chrome
  Request --> FooterOnly["Footer"]
  Dashboard --> ModalDetail["ModalDetail"]
  Dashboard --> ModalUpdate["ModalUpdate"]
  Dashboard --> ModalDelete["Inline Delete Modal"]
  Pickup --> API["API (see AGENTS.md)"]
  Delivery --> API
  Dashboard --> API
  ModalUpdate --> API
```

### State & Side Effects per Component

| File | State / Form Mechanism | Side Effects |
| --- | --- | --- |
| `src/pages/Request.tsx` | Stateless | None |
| `src/pages/Pickup.tsx` | `useForm()` + `useState(onSuccess)` | `POST /pickup-request` on submit |
| `src/pages/Delivery.tsx` | `useForm()` + `useState(onSuccess)` | `POST /pickup-request` on submit (button disabled/commented) |
| `src/pages/Dashboard.tsx` | `useState` (list, pagination, modals, `selectedId`, `option`, `refetchKey`, loaders) | `useEffect` fetch list + fetch detail; `DELETE` handler; client-side `.xlsx` export |
| `src/components/Modals/ModalDetail.tsx` | Presentational (props) | None |
| `src/components/Modals/ModalUpdate.tsx` | `useForm()` | `useEffect` syncs `dataDetail` via `setValue`; `PUT` on submit |
| `src/components/Toast.tsx` | `useState` (`show`, `title`, `message`) | `useEffect` registers module singleton `ToastManager.triggerToast` |

### Data Model (`pickup-request`)

See `AGENTS.md` for `shipment_status` and `shipping_options` enums and HTTP contract.

| Field | UI / Payload Type | Format & Edge Notes |
| --- | --- | --- |
| `id` | string | Record identifier for `:id` endpoints |
| `po_number` | string | Purchase order number |
| `part_name` | string | Part name |
| `quantity` | HTML `number` input (sent as string in `FormData`) | Expected numeric on read |
| `dimensi_part` | string | Sent as `"${length}x${width}x${height}"` (no spaces, no unit); `ModalDetail` displays `{data.dimensi_part} (L, W, H)` |
| `weight` | HTML `number` input (no `step`) | Displayed with `kg` suffix in `ModalDetail` |
| `total_cbm` | HTML `number` input (no `step`) | Total cubic meters |
| `pickup_address` | string | Free-text pickup location |
| `destination_address` | string | Preset `<select>`: `RnD` (East Jakarta) or `Warehouse Manufacture` (KITIC, Bekasi); option values contain `\u00a0` (see `AGENTS.md`) |
| `supplier_name` | string | Supplier name |
| `requester_name` | string | Requester name |
| `import_documents` | `File` on upload / string on read | Packing List / Commercial Invoice |
| `shipping_options` | string | See `AGENTS.md` enums |
| `shipment_status` | string | See `AGENTS.md` enums |
| `pickup_date` | date string | Rendered via `toLocaleDateString()` (locale-dependent; renders `Invalid Date` when empty/invalid) |
| `request_date` | date string | Rendered in `ModalDetail` via `toLocaleDateString()` (same `Invalid Date` hazard) |

## 3. Visual & UI Design System

Uses **Bootstrap 5.3.3** (`bootstrap/dist/css/bootstrap.css`) and **react-bootstrap 2.10.7**. Bootstrap CSS is imported by `src/index.css`. Request UI uses inline JSX `style` props. Application styles live in `src/App.css`.

### Color & Contrast Tokens

| Role | Background / Class | Foreground | Measured Contrast | Where Used |
| --- | --- | --- | --- | --- |
| Navbar Brand Bar | `#21D1FA` | Bootstrap default dark body text | — | `NavigationBar` sticky top header |
| Landing Background | `#f3f6fa` | — | — | `Request` full-viewport container |
| CTA — Delivery | `#1CB0F6` | `#fff` (Bootstrap `btn-primary` default) | **2.44:1** (fails WCAG AA 4.5:1) | `Request Delivery` button on `/request` |
| CTA — Pickup | `#006EDC` | `#fff` (Bootstrap `btn-primary` default) | **4.93:1** (passes WCAG AA) | `Request Pickup` button on `/request` |
| Detail Surface (inline) | `#fff` | Bootstrap default | — | `ModalDetail` inner wrapper (cards inherit `--bs-card-bg`) |
| Success Action | Bootstrap `success` | Bootstrap default | — | Form submit, `Confirm Update`, `Export to Excel` |
| Destructive Action | Bootstrap `danger` | Bootstrap default | — | Delete modal `Confirm` |
| Neutral Action | Bootstrap `secondary` | Bootstrap default | — | Row `Menu` dropdown, delete modal `Close` |
| Status Pill | Bootstrap `bg-warning` | Bootstrap default | — | All `shipment_status` values |
| Table Header | Bootstrap `table-primary` | Bootstrap default | — | Dashboard `<thead>` |
| Link Action | Bootstrap `link` | Bootstrap default | — | `import_documents` cell button |
| Muted Text | Bootstrap `text-muted` | Bootstrap default | — | Footer copyright |

Hover/active/focus states on `/request` CTAs inherit Bootstrap `btn-primary` defaults because only `background` and `border: "none"` are overridden inline.

### Typography & Exact UI Copy

Uses Bootstrap 5 default system font stack (no external webfonts loaded).

- **HTML title**: `Maka Logistic` (`index.html`; no favicon configured)
- **Navbar brand**: `fs-4 fw-bold` — `"Logistic"` next to logo
- **Page headings (`<h2>`)**:
  - `Dashboard`: `"Dashboard Pickup Requests"` (`<header className="text-center my-4">`)
  - `Pickup`: `"Request Pickup Part Import"` (`mb-4`)
  - `Delivery`: `"Request Delivery Part"` (`mb-4`)
  - `ModalDetail` body heading: `"Request"` (`mb-4 fw-bold`)
- **Modal titles**: `"Detail"`, `"Update"`, `"Delete request"`
- **Confirmation state (`Pickup`/`Delivery`)**: `fs-4 fw-medium` — `"Request has submited"` (typo in source; no back/reset CTA)
- **Delete modal body**: `"Are you sure you wanna delete data request?"`
- **Table empty state**: `"No data found."`
- **Footer**: `14px`, `mt-4`, `text-muted` — `"© {year} Maka Logistic. All rights reserved."`

### Brand Assets

- `src/assets/maka-logo.png`:
  - `NavigationBar`: `height="50"`, `className="d-inline-block align-top me-1"`, `alt="logo"`
  - `Request`: `maxHeight: "100px"`, `width: "100%"`, `objectFit: "contain"`, `alt="Maka Logo"`

### Layering (`z-index`)

- `NavigationBar`: `zIndex: 1` (`position: "sticky"`, `top: 0`, `mb-4`)
- `ToastAlert`: `zIndex: 2` (`position: "fixed"`, `top: 10`, `right: 10`) — renders **behind** Bootstrap modals (`1055`) and backdrop (`1050`).

### Layout & Component Anatomy

- **`Request` (`/request`)**: `Container fluid` (`vh-100 d-flex flex-column p-0`), section (`flex: 1`, `px-3`), centered borderless `Card` (`shadow-lg rounded-4`), `Row className="gx-3"`, two `Col xs={12} sm={6}` (`mb-3 mb-sm-0` on first column). Buttons wrapped in `<Link><Button>` (`padding: "12px 0"`, `borderRadius: "8px"`, `fontWeight: "600"`). `Footer` sits inside the `vh-100` flex column.
- **`Pickup` / `Delivery` (`/request/*`)**: Centered `Card` (`shadow`, `maxWidth: "600px"`). Vertical stack (`mb-3`, `mb-4` on last group) of 13 groups: `Po Number`, `Part name`, `Quantity`, `Dimension (Length, Width, Height)` (3-col `Row`/`Col`), `Weight`, `Total CBM`, `Pickup address`, `Destination address` (`Form.Select`), `Pickup date`, `Supplier name`, `Requester name`, `Document import (Packing List, Commercial Invoice)` (`file`), `Options` (`Form.Select`). Missing file triggers native `alert()`. No submitting/disabled state during `POST`.
- **`Dashboard` (`/system-request/dashboard`)**: `Container fluid`. Toolbar: search `Form.Control` (`xs={12} sm={4}`) + `Export to Excel` (`xs={12} sm={8} text-sm-end mt-3 mt-sm-0`). Responsive bordered striped hover `Table` (`thead` `table-primary text-truncate`) with **14 visible columns**: `#`, `PO Number`, `Part Name`, `Quantity`, `Total CBM`, `Pickup Address` (`text-truncate`, `maxWidth: 100`, tooltip), `Destination Address` (`text-truncate`, `maxWidth: 200`, tooltip), `Supplier Name`, `Requester Name`, `Shipping Options`, `Pickup Date`, `Document Import`, `Status` (`bg-warning rounded-pill px-1`), `Action` (`DropdownButton` `Menu`: `Detail`/`Update`/`Delete`). **3 commented-out columns**: `Dimensions`, `Weight`, `Request Date`. Tooltips: `placement="right"`, `delay={{ show: 250, hide: 300 }}`. Pagination bar: `d-flex justify-content-between align-items-center mt-3` with unbounded page buttons.
- **`ModalDetail`**: `size="lg"`, `fullscreen="md-down"`, `closeButton`, renders 15 `row mb-2` entries (`col-4 fw-semibold` label, `col-8` `: value`) or centered `Spinner`.
- **`ModalUpdate`**: `centered`, `closeButton`, single `Form.Select` (`Shipment Status:`) or centered `Spinner`. Footer `Confirm Update` (`variant="success"`) stays visible while loading. No submitting/disabled state during `PUT`.
- **Inline Delete Modal (`Dashboard.tsx`)**: `centered`, `backdrop="static"`, `keyboard={false}`, `Close` (`secondary`) + `Confirm` (`danger`). No deleting/disabled state during `DELETE`.
- **`ToastAlert`**: `Toast` (`delay={5000}`, `autohide`) with `Toast.Header` (`title`) and `Toast.Body` (`message`). No semantic color variants (`Success`/`Warning`/`Error` render identically).

### Responsive Breakpoints

- `sm` (≥576px): horizontal layout for Request CTAs (`mb-sm-0`) and Dashboard toolbar (`text-sm-end mt-sm-0`).
- `md-down` (<768px): `ModalDetail` expands fullscreen; `ModalUpdate` and delete modal remain centered dialogs.

## 4. Design, UX & Accessibility Gaps

### High
- **Contrast fail**: `#1CB0F6` Delivery button with `#fff` text measures `2.44:1` (below WCAG AA `4.5:1`).
- **Z-index occlusion**: `ToastAlert` (`zIndex: 2`) renders behind Bootstrap modals (`1050`/`1055`), hiding error toasts triggered inside open modals.
- **Invalid HTML nesting**: `Request.tsx` nests `<Button>` inside `<Link>` (`<a><button>`). Use `as={Link}` on `Button` instead.
- **Silent errors**: Failed list fetch, detail fetch, and delete requests show no user-facing error state (see `AGENTS.md`).

### Medium
- **No loading/submitting locks**: Form submit, `Confirm Update`, and delete `Confirm` allow double-submission; `ModalUpdate` leaves `Confirm Update` clickable during `loading`.
- **Status & toast differentiation**: All `shipment_status` pills use `bg-warning`; all `ToastAlert` severities share one default style.
- **Navigation gap**: `NavigationBar` logo/brand does not link to `/request`, and no UI links to `/system-request/dashboard`.
- **Mobile overflow**: `Dashboard` pagination bar (`d-flex justify-content-between`) lacks wrapping and renders every page number; `Request` `vh-100` can clip on short viewports.
- **Unstyled table cells**: Address and status cells wrap text in `<p>` elements without `mb-0`, adding extra vertical padding.

### Low
- **Inline tokens**: Brand colors and spacing live inline instead of CSS custom properties.
- **Asset/copy polish**: Missing favicon; inconsistent logo `alt` (`"logo"` vs `"Maka Logo"`); confirmation typo `"Request has submited"`; no back/submit-another action after submission.
- **Duplicate/disabled forms**: `Pickup`/`Delivery` drift and commented `Delivery` submit button (see `AGENTS.md`).
