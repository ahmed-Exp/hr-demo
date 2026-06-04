# Project Structure

## Folder tree

```
HR Demo/
├── .ai-nav/              ← AI navigation system (this directory)
├── .claude/              ← Claude Code settings
├── .agents/              ← Skill definitions (frontend-design)
├── app/                  ← Vite React application root
│   ├── src/
│   │   ├── App.jsx       ← ENTIRE application (337 KB, ~4100 lines)
│   │   ├── main.jsx      ← React root mount
│   │   ├── ThemeProvider.jsx  ← Dark/light mode context
│   │   ├── App.css       ← Global styles
│   │   ├── index.css     ← Tailwind entry
│   │   └── components/
│   │       ├── Button.jsx
│   │       ├── Input.jsx
│   │       └── Modal.jsx
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── eslint.config.js
├── docs/
│   └── superpowers/
│       ├── plans/        ← Implementation plans (e.g. leave-cancellation)
│       └── specs/        ← Feature design specs
├── HR_DEMO_SPECIFICATION.md   ← Source of truth for all features
├── HR_DEMO_SPEC_FUNCTIONAL.md ← Functional spec supplement
├── CLAUDE.md             ← Claude instructions for this project
└── code.txt              ← (unknown — likely a snapshot export)
```

## Architecture pattern

**Monolith component** — the entire app is one file. No code-splitting, no separate page files, no context other than ThemeProvider. All state lives in a single `App` component using `useState` and `useMemo`. Navigation is driven by an `activeTab` string.

The `components/` directory has generic UI primitives (Button, Input, Modal) that appear to be unused or lightly used — all functional modals are defined as local `const` components inside `App.jsx`.
