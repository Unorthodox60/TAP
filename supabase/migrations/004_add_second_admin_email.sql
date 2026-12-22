-- Migration 004: Add triveniacharprayagraj@gmail.com as a second admin email
-- Do NOT edit 001, 002, or 003 migrations.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) in (
    'aryantripathi198@gmail.com',
    'triveniacharprayagraj@gmail.com'
  );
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
      when lower(coalesce(new.email, '')) in (
        'aryantripathi198@gmail.com',
        'triveniacharprayagraj@gmail.com'
      ) then 'admin'
      else 'customer'
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
