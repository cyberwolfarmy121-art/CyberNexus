# CYBERSTORE

CYBERSTORE is a Next.js foundation for an authorized cybersecurity and educational hardware marketplace.

## Run locally

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and fill the placeholders.
3. Apply `supabase/cyberstore.sql` in Supabase SQL editor.
4. Configure Supabase Auth redirect URLs.
5. Run `npm run dev`.

## External setup

- Supabase: create project, configure Auth, apply the migration, and configure RLS.
- Stripe: create test keys and a webhook endpoint at `/api/stripe/webhook`; subscribe to relevant checkout/payment events.
- Resend: verify a sender domain and configure `RESEND_FROM_EMAIL`.
- Never expose `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, or `STRIPE_WEBHOOK_SECRET` to browser code.
- For email OTP/password flows, configure Supabase Auth email templates and either Supabase SMTP using Resend or a custom SMTP provider. The UI uses Supabase native OTP APIs; application transaction emails use Resend API.
- Configure Supabase URL configuration redirect allowlists for `/auth/callback`.
- Configure Stripe webhook `checkout.session.completed`, `payment_intent.succeeded`, and refund events to `/api/stripe/webhook`.

## Initial administrator

Create the administrator account in Supabase Auth, verify it, obtain its UUID, and grant `admin` through a privileged deployment process. The repository deliberately does not grant roles based on email.

Do not seed the role with a frontend email check. A controlled SQL/service-role deployment step should verify the UUID and insert `public.user_roles(user_id, role)`.

## Payment safety

Checkout prices are re-derived by the server from `src/lib/catalog.ts`; Stripe success redirects are not payment proof. Fulfillment and order updates must happen only from verified, idempotent webhook events.

## Validation

- `npm run lint`
- `npm run build`
- Test mobile layouts and route separation after configuring Supabase.

The account and admin screens are setup surfaces in this foundation; full authenticated CRUD and operational portals require the configured Supabase/Stripe services and remaining operational implementation.
