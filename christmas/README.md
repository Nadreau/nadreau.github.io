# Niko's Christmas List

A shared Christmas list. Family opens the page, types a name and claims a gift, with no account and no password. Niko edits from the "For Niko" side after signing in with his email.

- `index.html`, `app.js`: the page
- `config.js`: Supabase project URL and public key. The database rules do the locking.
- `supabase/schema.sql`: tables, rules and photo storage
- `img/`: product photos
- `prices.json`: prices refreshed every morning (see PRICES.md)
