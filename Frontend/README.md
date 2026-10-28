# Shareplate

Shareplate is a food-sharing app for donors, community members, nonprofits, event organizations, and admins.

## Run locally

1. In `Backend`, set `MONGODB` and `JWT_SECRET` in `.env`. Optionally set `PORT` (defaults to `3000`) and `FRONTEND_URL` (defaults to `http://localhost:5173`).
2. Start the API with `node express.js` from the `Backend` folder.
3. In `Frontend`, run `npm install` once and then `npm run dev`.
4. To point the frontend at another API URL, set `VITE_API_URL` in the frontend environment (defaults to `http://localhost:3000`).

## Frontend code

- `src/App.jsx` handles login state and selects the current page.
- `src/components/PublicPages.jsx` contains the home, about, contact, header, footer, and login/register views.
- `src/components/Dashboard.jsx` contains role-based dashboard data and actions.
- `src/components/DonationDialogs.jsx` contains donation details, donation form, and request dialogs.
- `src/api.js` configures the shared Axios client.
- `src/utils/donations.js` contains shared donation status and date helpers.

## Roles

New accounts can register as donors, community members, NGOs/nonprofits, or event organizations. Admin accounts are intentionally not available through public registration; promote a trusted account to the `Admin` role in the database. Admins can view member email and join dates, block or unblock non-admin accounts, verify donors and NGOs, and manage donation listings. Blocked accounts are denied access by the API. Every role can create and manage its own donation listings; donors can approve or decline requests for their food. Community members, NGOs, and event organizations can browse and request available donations; request status updates appear in their dashboard and refresh automatically while it is open.
