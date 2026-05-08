## Demo Temple Data

This folder contains always-available temple records used for demos and fallback publishing.

### Included Demos

- `iskcon-bengaluru.json`
  Active demo profile for `ISKCON Temple Bengaluru`, curated from the official ISKCON Bangalore site into visitor planning, darshan timings, prasadam, accessibility, festivals, and donation causes.
  Public microsite: `/temple/iskcon-temple-bengaluru`
  Temple admin login: `/temple/iskcon-temple-bengaluru/admin/login`

- `virupaksha-hampi.json`
  Active demo profile for `Virupaksha Temple Hampi`.
  Public microsite: `/temple/virupaksha-temple-hampi`
  This demo intentionally leaves `website_url` blank to show how Divya Darshan can publish a polished microsite for a famous temple without its own webpage.

- `kashi-vishwanath-full-demo.json`
  Active full-feature demo profile for `Kashi Vishwanath Full Feature Demo`.
  Public microsite: `/temple/kashi-vishwanath-full-demo`
  Temple admin login: `/temple/kashi-vishwanath-full-demo/admin/login`
  Admin email: `kashi.demo@divyadarshan.local`

### Demo Admin Password

All bundled demo temple admins use the shared local demo password: `Demo@12345`.

### Purpose

- Keeps at least one polished temple microsite available from the main page.
- Lets the main site show a working temple even before new registrations are approved.
- Helps demos continue to work if Supabase is temporarily unavailable.
