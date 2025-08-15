# Leave Management System (Frontend Only)

A simple, self-contained Leave Management System built with HTML, CSS, and JavaScript. It uses browser localStorage for persistence and requires no backend.

## Features
- Employee and Manager roles (switch via Role dropdown)
- Submit leave requests (Annual, Sick, Unpaid)
- Auto-calculated business days (excludes weekends)
- Overlap detection for employee requests
- Manager approval, rejection, and revocation
- Per-employee leave balances by year, auto-adjusted on approval
- Manage employees and balances
- Filters and CSV export

## Getting Started
- Open `index.html` in a modern browser.
- Seed data will load on first run (3 employees + example requests).

## Notes
- Data is stored in `localStorage`. Clearing site data resets the app.
- Business days exclude weekends only; holidays are not included.
- Cross-year requests split balances across years automatically.

## File Structure
- `index.html` – UI markup and modals
- `styles.css` – Styling and layout
- `app.js` – App logic and persistence