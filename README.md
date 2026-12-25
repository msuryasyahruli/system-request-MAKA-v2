# Maka Logistic

React 18 + Vite portal for logistics requests and the sparepart dashboard.

## Development

Run `npm install`, then `npm run dev`. Verify changes with `npm run lint` and `npm run build`.

## Source structure

```text
src/
  assets/
    data/                  # Sparepart dashboard fixture data
    maka-logo.png          # Brand asset processed by Vite
  components/
    layout/                # Shared navigation and footer
    modals/                # Request detail and update modals
    Toast.jsx              # Shared notifications
  pages/                   # Route screens
  services/api.js          # Shared Axios client and public API URL
  App.jsx                  # Root module and routing
  main.jsx                 # React mounting
  index.css                # Global CSS and Bootstrap
  App.css                  # Application styles
```

This follows the Vite + React structure in the reference. Add `hooks/` for reusable React logic, `context/` for shared state, and `utils/` for pure helpers when needed. Add `public/` when static files must be served without Vite processing. `pages/` holds the existing route screens.

Keep API integration in `services/`, reusable UI in `components/`, and global styling in `index.css`. Add application styling to `App.css`.

## API configuration

`src/services/api.js` exports a shared Axios client and `API_URL`. It defaults to the existing MAKA API. Override it using `VITE_API_URL` in `.env.local`, then restart Vite. All `VITE_*` values are public and must not contain secrets.

See `DESIGN.md` for product conventions and `AGENTS.md` for the API contract and checks. No test runner or formatter is configured.
