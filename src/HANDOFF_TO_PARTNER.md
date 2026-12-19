# Adib's JavaScript / Backend Handoff

This is my portion of the INST377 final project.

## Backend
`index.js` contains the three required backend routes:

- `GET /api/shops`
  - external Auto BodyShop Near API
  - examples:
    - `/api/shops?zip=20740`
    - `/api/shops?city=Houston&state=TX`

- `GET /api/favorites`
  - reads favorites from Supabase

- `POST /api/favorites`
  - writes favorites to Supabase

## Frontend JavaScript
`public/app.js` contains the search and favorite logic.

It expects these HTML IDs:

- `search-form`
- `zip-input`
- `city-input`
- `state-input`
- `results`
- `favorites`

Include this in the HTML before `</body>`:

```html
<script src="app.js"></script>
```

## Supabase
Run `supabase_setup.sql` in the Supabase SQL editor.

Create a local `.env` file using `.env.example`:

```text
SUPABASE_URL=...
SUPABASE_KEY=...
```

Do NOT commit `.env`.

## Run locally

```bash
npm install
npm start
```

Then open:

```text
http://localhost:3000
```

## Vercel
Add these Environment Variables in Vercel:

- `SUPABASE_URL`
- `SUPABASE_KEY`

This should be merged into the professor's Week 13 template/current project repo.
Do not replace the existing HTML/CSS.
