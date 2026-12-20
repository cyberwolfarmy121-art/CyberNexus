create extension if not exists pgcrypto;

create type public.app_role as enum ('customer', 'admin');
create type public.order_status as enum ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  mobile text,
  country text,
  state text,
  city text,
  address text,
  postal_code text,
  is_suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role public.app_role not null default 'customer',
  granted_at timestamptz not null default now(),
  granted_by uuid references auth.users(id)
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'admin');
$$;

create table public.product_categories (id uuid primary key default gen_random_uuid(), name text unique not null, slug text unique not null, created_at timestamptz not null default now());
create table public.products (
  id uuid primary key default gen_random_uuid(), category_id uuid references public.product_categories(id), name text not null,
  slug text unique not null, description text not null default '', price_cents integer not null check (price_cents >= 0),
  compare_at_cents integer check (compare_at_cents >= 0), stock integer not null default 0 check (stock >= 0),
  active boolean not null default true, featured boolean not null default false, specifications jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.product_images (id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade, storage_path text not null, alt text, sort_order integer not null default 0);
create table public.inventory (id uuid primary key default gen_random_uuid(), product_id uuid unique not null references public.products(id) on delete cascade, quantity integer not null default 0 check (quantity >= 0), updated_at timestamptz not null default now());
create table public.carts (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade, session_id text, created_at timestamptz not null default now());
create table public.cart_items (id uuid primary key default gen_random_uuid(), cart_id uuid not null references public.carts(id) on delete cascade, product_id uuid not null references public.products(id), quantity integer not null check (quantity > 0), unique(cart_id, product_id));
create table public.orders (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id), status public.order_status not null default 'pending', subtotal_cents integer not null, shipping_cents integer not null default 0, discount_cents integer not null default 0, total_cents integer not null, stripe_checkout_session_id text unique, tracking_number text, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.order_items (id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id) on delete cascade, product_id uuid references public.products(id), name text not null, unit_price_cents integer not null, quantity integer not null check (quantity > 0));
create table public.payments (id uuid primary key default gen_random_uuid(), order_id uuid references public.orders(id), stripe_event_id text unique, stripe_payment_intent_id text, amount_cents integer not null, status text not null, created_at timestamptz not null default now());
create table public.reviews (id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade, user_id uuid not null references auth.users(id), rating integer not null check (rating between 1 and 5), body text, approved boolean not null default false, created_at timestamptz not null default now());
create table public.wishlists (id uuid primary key default gen_random_uuid(), user_id uuid unique not null references auth.users(id) on delete cascade);
create table public.wishlist_items (wishlist_id uuid not null references public.wishlists(id) on delete cascade, product_id uuid not null references public.products(id) on delete cascade, primary key(wishlist_id, product_id));
create table public.coupons (id uuid primary key default gen_random_uuid(), code text unique not null, amount_cents integer, percent integer check(percent between 1 and 100), active boolean not null default true, expires_at timestamptz);
create table public.addresses (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, label text not null, line1 text not null, city text not null, state text not null, postal_code text not null, country text not null, is_default boolean not null default false);
create table public.notifications (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade, title text not null, body text not null, read boolean not null default false, created_at timestamptz not null default now());
create table public.audit_logs (id bigint generated always as identity primary key, actor_id uuid references auth.users(id), action text not null, target_type text, target_id text, metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now());
create table public.newsletter_subscribers (email text primary key, subscribed boolean not null default true, created_at timestamptz not null default now());

create table public.shipping_settings (
  id boolean primary key default true check (id),
  flat_rate_cents integer not null default 0 check (flat_rate_cents >= 0),
  free_shipping_threshold_cents integer,
  updated_at timestamptz not null default now()
);
create table public.banners (id uuid primary key default gen_random_uuid(), title text not null, body text, image_path text, active boolean not null default true, sort_order integer not null default 0, created_at timestamptz not null default now());
create table public.announcements (id uuid primary key default gen_random_uuid(), title text not null, body text not null, active boolean not null default true, starts_at timestamptz, ends_at timestamptz, created_at timestamptz not null default now());
create table public.payment_transactions (id uuid primary key default gen_random_uuid(), order_id uuid references public.orders(id), provider text not null default 'stripe', provider_reference text unique, amount_cents integer not null, status text not null, raw_event jsonb, created_at timestamptz not null default now());
create table public.otp_challenges (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  purpose text not null,
  otp_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);
create index otp_challenges_email_created_idx on public.otp_challenges(email, created_at desc);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, mobile, country, state, city, address, postal_code)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), coalesce(new.raw_user_meta_data->>'mobile',''),
          coalesce(new.raw_user_meta_data->>'country',''), coalesce(new.raw_user_meta_data->>'state',''),
          coalesce(new.raw_user_meta_data->>'city',''), coalesce(new.raw_user_meta_data->>'address',''),
          coalesce(new.raw_user_meta_data->>'postal_code',''))
  on conflict (id) do update set full_name = excluded.full_name, mobile = excluded.mobile,
    country = excluded.country, state = excluded.state, city = excluded.city, address = excluded.address,
    postal_code = excluded.postal_code;
  insert into public.user_roles (user_id, role) values (new.id, 'customer') on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.addresses enable row level security;
alter table public.notifications enable row level security;

create policy "profiles own read" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "profiles own update" on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy "roles admin read" on public.user_roles for select using (public.is_admin());
create policy "active products public" on public.products for select using (active or public.is_admin());
create policy "orders own or admin" on public.orders for select using (user_id = auth.uid() or public.is_admin());
create policy "order items own or admin" on public.order_items for select using (exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())));
create policy "addresses own" on public.addresses for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notifications own" on public.notifications for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "products admin write" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "categories public read" on public.product_categories for select using (true);
create policy "categories admin write" on public.product_categories for all using (public.is_admin()) with check (public.is_admin());
create policy "banners public read" on public.banners for select using (active);
create policy "banners admin write" on public.banners for all using (public.is_admin()) with check (public.is_admin());
create policy "announcements public read" on public.announcements for select using (active);
create policy "announcements admin write" on public.announcements for all using (public.is_admin()) with check (public.is_admin());
create policy "audit admin read" on public.audit_logs for select using (public.is_admin());
create policy "newsletter subscribe" on public.newsletter_subscribers for insert with check (true);
create policy "newsletter admin" on public.newsletter_subscribers for select using (public.is_admin());

alter table public.banners enable row level security;
alter table public.announcements enable row level security;
alter table public.product_categories enable row level security;
alter table public.audit_logs enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Controlled deployment: insert the initial admin only through a privileged deployment process.
-- insert into public.user_roles (user_id, role) values ('<verified-user-uuid>', 'admin');
