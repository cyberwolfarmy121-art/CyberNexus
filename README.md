# CYBERNEXUS

A responsive React + TypeScript website for an independent, student-led cybersecurity community. The public pages are usable without a backend; membership submission, sign-in, member IDs, administration, and live verification require a configured Supabase project.

## Run locally

```sh
npm install
npm run dev
```

To check the production build and lint:

```sh
npm run build
npm run lint
```

## Connect membership services

1. Create a Supabase project.
2. In the Supabase SQL editor, run [`supabase/schema.sql`](./supabase/schema.sql). It creates the application and membership tables, Row Level Security policies, membership ID generation, admin-only review/status/role procedures, and a public verification procedure.
3. In Supabase Auth, configure email sign-in and add the deployed site URL plus `http://localhost:5173` to the allowed redirect URLs.
4. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the Supabase project API settings. The anon/publishable key is intended for browser use; never put the service-role key in a `VITE_` variable or client code.
5. Create the first trusted administrator as an Auth user. In the SQL editor, run the commented `UPDATE auth.users` statement at the end of `supabase/schema.sql`, replacing the email with that account's exact email. `app_metadata` is not editable by the account holder. The admin interface is at `/admin`.
6. Deploy the site and set the same two environment variables in the hosting provider. Configure SPA rewrites for direct visits to `/verify/:membershipId`, `/member`, and `/admin`. The included `vercel.json` supplies this for Vercel.

For an existing project created with the earlier schema, run [`supabase/upgrade_membership_security.sql`](./supabase/upgrade_membership_security.sql) in the Supabase SQL editor before deploying. It replaces sequential membership IDs with random IDs, updates the approval procedure to issue random IDs, and prevents duplicate member records for the same email. Reissued IDs change the URLs embedded in existing cards; members must download their cards again. If the unique email index cannot be created because duplicate member records already exist, resolve those duplicates before retrying.

With no Supabase environment configured, the public site still works, but the join form and member/admin tools explicitly report that the service is unavailable. They do not report false submissions or verifications.

### Application and approval flow

- Students submit an application at `/join`; it is inserted as `pending`.
- Administrators sign in at `/admin`, review applications, and approve/reject them. Approval creates an active member record with an unpredictable ID such as `CNX-2026-<random-uuid>` in one database transaction. A case-insensitive unique index allows at most one member record per email address.
- Members sign in at `/member` using the email address on the approved application. Only an authenticated user whose email matches the member record can read that record.
- Active members receive a card, a generated QR code, and PNG/PDF download controls. The QR opens `/verify/:membershipId`; the page retrieves the current status from the database, not from the QR contents.
- Administrators can set roles and move memberships between active, suspended, and revoked. Membership status and role are never editable by members.
- Applications can be submitted without signing in; an application is not a membership, and only administrators can approve it.

The public verification endpoint returns only the fields displayed on the credential. Treat names, roles, college, membership IDs, and issue dates as intentionally public credential information. Apply an appropriate retention policy to rejected applications before production use.

## Updating site content

- **Brand:** The inline wolf mark and brand name are in `src/App.tsx` (`WolfMark` and `Brand`); update the matching favicon in `public/favicon.svg`. The supplied wolf mark is the project's initial identity asset; replace it with approved official artwork if one is provided.
- **Divisions and principles:** Edit the `divisions` and `principles` arrays near the top of `src/App.tsx`.
- **Events:** Edit `eventTypes` and `sampleEvents` in `src/App.tsx`. The visible cards are explicitly sample content with `DATE TBD` and disabled registration. Replace sample entries with confirmed event details and wire a real registration URL before publishing.
- **Projects:** Edit `projectTypes` and add approved project entries in the projects section. Add GitHub destinations only when an actual project repository exists.
- **Leadership:** Update `teamRoles` and the team section when names, roles, and profile assets have been confirmed and approved for publication. The current unfilled roles are placeholders.
- **Partnerships and social links:** The collaboration copy and social platform placeholder links are in `Footer` and the partnerships section. Replace placeholder destinations only after accounts/partnerships are confirmed and permission is obtained.
- **Contact:** Replace `hello@cybernexus.community` with the community's monitored address in `Footer` and the collaboration mailto link.
- **Membership card:** The reusable card is the `MemberCard` component. It uses the same wolf verification emblem for each active member. Applicant-provided profile image URLs are optional; image-host CORS rules can affect PNG/PDF export.
- **Visual system:** Global colors, fonts, and reduced-motion behavior are in `src/index.css`; component and responsive styles are in `src/App.css`.

## Routes

- `/` — public community homepage
- `/join` — application form
- `/member` — secure member sign-in and membership card
- `/verify/:membershipId` — live membership status lookup
- `/admin` — administrator sign-in and membership management

The application uses a client-side router; retain the SPA rewrite when deploying so deep links work on refresh.
