# AGENTS.md

## Context Pointers

- Read `DESIGN.md` before changing routes, layout, visual tokens, copy, forms, table UX, modals, or `pickup-request` fields.
- Read `package.json`, `eslint.config.js`, `src/main.tsx`, and `src/App.tsx` directly for scripts, lint rules, and route definitions (do not duplicate them here).
- No test runner or formatter is configured in `package.json`.

## Conventions

- **Forms**: Use `react-hook-form` (`register`, `handleSubmit`, `formState.errors`, `setValue`, `reset`) with `react-bootstrap` `Form`, `isInvalid`, and `Form.Control.Feedback`.
- **HTTP**: Route API calls through one shared constant or `import.meta.env.VITE_API_URL`. All callers use the shared Axios client from `src/services/api.ts`; this module exports `API_URL` and configures `baseURL`.
- **Notifications**: Call `toast({ title, message })` from `src/components/Toast.tsx`. Mount a single `<ToastAlert />` per page tree and clear `ToastManager.triggerToast` on unmount.
- **Prop defaults**: Use JS default parameters on function components (e.g. `function ModalDetail({ data = {} })`). React 18.3 deprecates `.defaultProps` on function components (removed in React 19) and ignores `.defaultValues`.
- **Secrets**: Keep secrets out of git and client bundles; use `import.meta.env.VITE_*` only for public config. `.gitignore` omits `.env`, and `.env` defines `REACT_APP_API_KEY` (unexposed by Vite).
- **Verification / exports**: `Dashboard.tsx` exports spreadsheets via `xlsx` and `file-saver`; SPA fallback lives in `vercel.json`.

## API Contract

Base URL: `https://maka-system-api-v1.vercel.app`

| Method | Endpoint | Content-Type | Notes |
| --- | --- | --- | --- |
| `GET` | `/pickup-request` | `application/json` | Params: `page`, `search`. Expects `res.data.status === "success"`, `data`, `pagination: { currentPage, limit, totalPage, totalData }`. |
| `GET` | `/pickup-request/:id` | `—` | Expects `res.data.status === "success"`, `data: [item]`. |
| `POST` | `/pickup-request` | `multipart/form-data` | See `DESIGN.md` for `pickup-request` fields; checks `response.data.status === "success"`. |
| `PUT` | `/pickup-request/:id` | `application/json` | Body: `{ shipment_status }`; checks `response.data.status === "success"`. |
| `DELETE` | `/pickup-request/:id` | `—` | Reads `response.data.message` (no `status` check). |

Enums in UI:
- `shipment_status`: `Waiting`, `On process`, `On delivery`, `Has arrived`, `Finished`
- `shipping_options`: `Air`, `Ocean`

## Known Gotchas

### Forms (`src/pages/Pickup.tsx`, `src/pages/Delivery.tsx`)
- `Pickup.tsx` and `Delivery.tsx` duplicate the same form and both post to `/pickup-request`.
- `Delivery.tsx:301` has its submit button commented out (and `disabled`).
- `Pickup.tsx:37` checks `data.import_documents[0]` without `Delivery.tsx:37`'s `data.import_documents &&` guard.
- Both check `isInvalid={!!errors.part_name}` on `po_number` instead of `errors.po_number` (`Pickup.tsx:87`, `Delivery.tsx:87`).
- Both omit `Form.Control.Feedback` for `length`/`width`/`height` (`lines 124-158`) and omit `step="any"` on `weight`/`total_cbm` (`lines 160-186`).
- `destination_address` `<option value>` strings contain non-breaking spaces (`\u00a0`).

### Dashboard (`src/pages/Dashboard.tsx`)
- `selectedId` starts as `null` without a fetch guard, firing `GET /pickup-request/null` on initial mount (`lines 37,104-122`).
- Search input triggers a fetch every keystroke with no debounce/abort, never resets `option.page` to `1`, and never sets `loading` back to `true` (`lines 157-159`).
- Fetch and delete failures log to `console.error` only without user feedback (`lines 66-67,99-101,114-115`).
- Table uses array `index` as React `key` (`line 197`), reuses `id="tooltip"` across rows (`line 137`), and sets empty-state `colSpan="16"` on a 14-column table (`line 268`).
- Pagination shows `"Showing 1 to 0 of 0 entries"` when empty (`line 278`), calls single-argument `Math.min(...)` (`lines 280-282`), and leaves `Next` enabled when `totalPage` is `0`/`undefined` (`line 301`).
- `exportToCSV` (`line 128`) exports only the current page (`dataList`) as `request-report.xlsx`.
- `Document Import` button (`line 237`) has no click handler or `href`.

### Modals & Toast
- `ModalDetail.tsx:78,84` renders `"Invalid Date"` when `pickup_date`/`request_date` is missing or invalid.
- `ModalUpdate.tsx:74` misnames `controlId="poNumber"` on the status select; `Confirm Update` remains visible/clickable during `loading` (`lines 95-99`).

### Routing & Bundle (`src/main.tsx`)
- `Routes` (`src/App.tsx`) has no `*` fallback route.

## TypeScript

- Source uses `.ts` / `.tsx` with strict checking. Define props and form values with TypeScript types, not PropTypes.
- Run `npm run typecheck`; `npm run build` also checks types before Vite bundles the app.
- Use `src/types/shipment.ts` for request models and form values.

## Verification

1. Run `npm run lint` and confirm 0 errors.
2. Run `npm run build` and confirm clean exit with no build errors.
3. For browser-enabled runs, verify each affected route in `npm run dev`: `/request`, `/request/pickup-part-import`, `/request/delivery-part`, and `/system-request/dashboard` (list load, search, detail/update/delete modals, export). If no browser is available, state which UI checks remain unverified.
