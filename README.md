# Department of Mathematics: website

[![Tests](https://github.com/nour-hmadi/mathdep-frontend/actions/workflows/tests.yml/badge.svg?branch=dev)](https://github.com/nour-hmadi/mathdep-frontend/actions/workflows/tests.yml)

The React frontend of a university department's website: a public site, a Math Community where students post questions with math, profiles, and an admin dashboard. Everything on the pages comes from the API.

- **Live site:** https://mathdep-portal.netlify.app
- **Backend repository (API):** https://github.com/nour-hmadi/final_Backend
- **Try the dashboard:** sign in at https://mathdep-portal.netlify.app/login with `admin@example.com` / `admin123` (the sign-in page has a button that fills it in)

All names, news and research on the site are fictional demo content. The server is on a free plan that sleeps, so the first page can take up to a minute to load.

## Pages

| For | Pages |
|---|---|
| Everyone | Home, About, Academics, Programs, Courses, Calendar and exams, Admissions, Teaching staff, Research (each post with a full article and an optional PDF), News and events, Gallery, Contact, newsletter sign-up |
| Students | Math Community: ask questions and reply, with math (LaTeX) and a symbol toolbar with a live preview; posts appear after approval |
| Everyone with an account | A profile page with About and Activities tabs; your own profile can be edited |
| Admins | The dashboard (below) |

## Admin dashboard

- **Overview:** your most frequent actions of the last 30 days, the site today (with warnings for posts waiting, unread messages and news past their due date), and the latest changes by any admin.
- **One tab per part of the site:** pending posts, messages, news and events, teaching staff, users, newsletter, home page, gallery, research, programs, courses, calendar and admissions, site text and contact details.
- **Every list is a table** with search, filters and sortable columns; **Add** and **Edit** open a pop-up form.
- **News and events** have a due date; at posting time the admin chooses whether an item hides itself after that date or stays with a "past due" warning.

## How the data flows

- Pages read the API (`REACT_APP_API_URL`); the site's texts, programs, courses, calendar and admissions arrive in one request (`/api/content`) and are kept for 60 seconds.
- If the server can't be reached, built-in copies (`src/content/site.js`) are shown, so no page is ever empty.
- Signing in stores the token for the browser tab only (`sessionStorage`): closing the tab signs you out. If the server answers 401 (expired token or deactivated account), the app signs you out and opens the sign-in page.
- Who can see or change what (for example, a student's activity) is decided by the server; the pages only show what the API returns.
- Math is drawn by KaTeX; the rest of the text is shown as plain text, so nothing typed by a user runs as code.

## Built with

React 18 (Create React App), React Router 6, Axios, KaTeX, react-icons. Hosted on Netlify.

## Run it locally

The API must be running too (see the backend repository).

```bash
git clone https://github.com/nour-hmadi/mathdep-frontend.git
cd mathdep-frontend
npm install
echo "REACT_APP_API_URL=http://localhost:8000" > .env.development.local
npm start
```

The site opens on http://localhost:3000. `npm run build` makes the production version (Netlify uses `.env.production`, which points to the live API).

## Project structure

```
src/pages/        one file per page (Home, Research, Math Community, Profile…)
src/components/   shared parts: navbar, footer, page header, math text and math editor…
src/admin/        the dashboard: one file per tab, plus the shared table and pop-up
src/content/      the content hook (useSiteContent) and the built-in copies (site.js)
src/api.js        the API client: adds the token, signs out on 401
public/images/    campus photos and the research pictures
```

## Credits

Stock photos from [Pexels](https://www.pexels.com) (Pexels License). Built by Nour Hmadi: started in 2023 as a final project at Codi Tech, and reworked in 2026 with the dashboard, profiles, math editor and database-driven content.
