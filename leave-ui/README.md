# School Leave Management - Frontend

A simple React + TypeScript (Vite) frontend for requesting and tracking staff leave. Data is persisted in localStorage by default and can be replaced with a real API later.

## Prerequisites
- Node.js 18+
- npm 9+

## Setup
```bash
npm install
npm run dev
```

Then open the app at `http://localhost:5173`.

## Build
```bash
npm run build
npm run preview
```

## Notes
- Role switcher in navbar lets you toggle between Staff and Approver views.
- Data is stored under `localStorage` keys starting with `leaveUi:`.
- Swap the implementation in `src/api/leaveApi.ts` with real endpoints when backend is ready.