-- Migration 002: Switch admin email to aryantripathi198@gmail.com
-- Do NOT edit 001_init.sql (already applied); this migration supersedes it.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = 'aryantripathi198@gmail.com';
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.phone, new.raw_user_meta_data ->> 'phone', ''),
    case
      when lower(coalesce(new.email, '')) = 'aryantripathi198@gmail.com' then 'admin'
      else 'customer'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- Sync existing profile roles if accounts already exist (bypass role-guard trigger for migration only)
alter table public.profiles disable trigger trg_profiles_protect_role;

update public.profiles
set role = 'customer'
where lower(email) = 'aryantripathi058@gmail.com' and role = 'admin';

update public.profiles
set role = 'admin'
where lower(email) = 'aryantripathi198@gmail.com' and role <> 'admin';

alter table public.profiles enable trigger trg_profiles_protect_role;

-- Drop and recreate admin-referencing RLS policies cleanly using TO authenticated
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id or public.is_admin());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check (
    (select auth.uid()) = id
    and (role = 'customer' or public.is_admin())
  );

drop policy if exists "profiles_update_own_or_admin" on public.profiles;
create policy "profiles_update_own_or_admin"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id or public.is_admin())
  with check ((select auth.uid()) = id or public.is_admin());

drop policy if exists "addresses_select_own_or_admin" on public.addresses;
create policy "addresses_select_own_or_admin"
  on public.addresses for select
  to authenticated
  using ((select auth.uid()) = user_id or public.is_admin());

drop policy if exists "orders_select_own_or_admin" on public.orders;
create policy "orders_select_own_or_admin"
  on public.orders for select
  to authenticated
  using ((select auth.uid()) = user_id or public.is_admin());

drop policy if exists "orders_update_admin_only" on public.orders;
create policy "orders_update_admin_only"
  on public.orders for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "order_items_select_own_or_admin" on public.order_items;
create policy "order_items_select_own_or_admin"
  on public.order_items for select
  to authenticated
  using ((select auth.uid()) = user_id or public.is_admin());

drop policy if exists "reviews_delete_own_or_admin" on public.reviews;
create policy "reviews_delete_own_or_admin"
  on public.reviews for delete
  to authenticated
  using ((select auth.uid()) = user_id or public.is_admin());
