# Temple Self-Registration Platform

This folder contains the temple-specific frontend surfaces added in this session for the DivyaDarshan temple microsite platform.

## Pages

- `register_temple.html`
  20-step temple self-registration wizard with local draft save, slug check, branding preview, timings setup, and launch success state.
- `microsite_shell.html`
  Public temple microsite renderer for `/temple/:slug`.
- `temple_admin_login.html`
  Temple-scoped admin login for `/temple/:slug/admin/login`.
- `temple_admin.html`
  Temple admin dashboard for bookings, donations, QR analytics, profile editing, sevas, and events.

## Related Files Outside This Folder

- `/Users/octane/Downloads/divyadarhsna(trigger)/server.js`
  Temple APIs, JWT auth, QR tracking, and static route wiring.
- `/Users/octane/Downloads/divyadarhsna(trigger)/updated_dashboard_with_expanded_temples_and_feedback/code.html`
  Main-site CTAs, the live "Registered Temples" section, and the featured demo entrypoint for the ISKCON Bengaluru microsite.
- `/Users/octane/Downloads/divyadarhsna(trigger)/Admin Dashboard Overview/code.html`
  Main admin dashboard, including temple approval requests and approved temple admin portal shortcuts.
- `/Users/octane/Downloads/divyadarhsna(trigger)/data/demo-temples/iskcon-bengaluru.json`
  Ready-to-use demo temple profile that powers the ISKCON Bengaluru microsite from the main page.
- `/Users/octane/Downloads/divyadarhsna(trigger)/package.json`
  Runtime dependencies for temple auth.
- `/Users/octane/Downloads/divyadarhsna(trigger)/.env.example`
  Temple-platform environment variables.

## Naming

The folder is named `temple-self-registration-platform` to group the temple registration flow together with the public microsite and its admin surfaces, instead of scattering them at the dashboard root.

## Recommended Demo Flow

1. Open the main page at `/updated_dashboard_with_expanded_temples_and_feedback/code.html`.
2. Use the featured `Open ISKCON Mini Web` action from the Registered Temples area.
3. Use `Temple Admin Login` to jump directly to `/temple/iskcon-temple-bengaluru/admin/login`.
4. Use the registration wizard only when you want to create additional temple records beyond the built-in demo.
