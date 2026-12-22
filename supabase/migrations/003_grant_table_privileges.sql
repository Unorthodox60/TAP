-- Migration 003: Grant minimal Data API table privileges for anon/authenticated
-- Do NOT edit 001_init.sql or 002_update_admin_email.sql.

grant usage on schema public to anon, authenticated;
grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.addresses to authenticated;
grant select, insert on table public.orders to authenticated;
grant update (status, updated_at) on table public.orders to authenticated;
grant select, insert on table public.order_items to authenticated;
grant select on table public.reviews to anon, authenticated;
grant insert, update, delete on table public.reviews to authenticated;
grant select, insert, update, delete on table public.cart_items to authenticated;
