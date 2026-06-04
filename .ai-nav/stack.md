# Tech Stack

## Runtime

| Layer | Technology | Version |
|---|---|---|
| Framework | React | ^19.2.5 |
| Build tool | Vite | ^8.0.10 |
| Styling | Tailwind CSS v4 | ^4.3.0 |
| Icons | Lucide React | ^1.14.0 |
| Dark mode | `html.dark` class + Tailwind `darkMode: 'class'` | — |
| Routing | `activeTab` state (no router library) | — |

## Dev dependencies

| Tool | Version |
|---|---|
| @vitejs/plugin-react | ^6.0.1 |
| @tailwindcss/vite | ^4.3.0 |
| eslint | ^10.2.1 |
| eslint-plugin-react-hooks | ^7.1.1 |
| eslint-plugin-react-refresh | ^0.5.2 |

## Design tokens (from spec)

```
Light: --bg-primary #ffffff, --bg-secondary #f1f3f8, --accent #5b5bd6
Dark:  --bg-primary #141924, --bg-secondary #0d1017, --sidebar-bg #0a0c12
Accent: Indigo #5b5bd6
```

Custom Tailwind dark colors (`tailwind.config.js`):
- `dark.bg` = #0f1419
- `dark.card` = #1a1f2e
- `dark.border` = #2a3142
- `dark.text` = #e4e6eb
- `dark.text-secondary` = #a0a6b8

## Fonts (from spec)

- Body: Plus Jakarta Sans
- Data/IDs: JetBrains Mono / Fira Code

## Environment variables

None — fully client-side, no backend, no API keys.

## Notable constraints

- No external state management (Redux, Zustand, etc.)
- No router — single `activeTab` state
- All data is in-memory; no persistence (no localStorage for data, only theme)
- No backend / no API calls
- `REPORT_TODAY` hardcoded to `'2026-05-19'` in App.jsx:89
