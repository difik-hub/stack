begin;

create table public.stack_members (
  user_id uuid primary key references auth.users(id),
  display_name text not null check (char_length(trim(display_name)) between 1 and 80),
  active boolean not null default true
);

create table public.stack_orders (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 160),
  client text not null check (char_length(trim(client)) between 1 and 160),
  contact text not null default '' check (char_length(contact) <= 400),
  description text not null default '' check (char_length(description) <= 5000),
  next_step text not null default '' check (char_length(next_step) <= 600),
  status text not null default 'in_progress' check (status in ('in_progress','done','declined')),
  decline_reason text not null default '' check (char_length(decline_reason) <= 600),
  assignee uuid references public.stack_members(user_id),
  due_date date,
  amount numeric(12,2) check (amount >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'declined' or length(trim(decline_reason)) > 0)
);

create table public.stack_order_history (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.stack_orders(id),
  actor_id uuid not null references public.stack_members(user_id),
  actor_name text not null,
  happened_at timestamptz not null default now(),
  old_status text,
  new_status text not null
);
create index stack_orders_updated_idx on public.stack_orders (updated_at desc, id desc);
create index stack_history_order_idx on public.stack_order_history (order_id, id desc);

alter table public.stack_members enable row level security;
alter table public.stack_orders enable row level security;
alter table public.stack_order_history enable row level security;
revoke all on public.stack_members, public.stack_orders, public.stack_order_history from public, anon, authenticated;
grant select on public.stack_members, public.stack_orders, public.stack_order_history to authenticated;
grant insert (title,client,contact,description,next_step,status,decline_reason,assignee,due_date,amount),
      update (title,client,contact,description,next_step,status,decline_reason,assignee,due_date,amount)
  on public.stack_orders to authenticated;

create schema if not exists stack_private;
revoke all on schema stack_private from public;
grant usage on schema stack_private to authenticated;

create function stack_private.has_order_access() returns boolean
language sql stable security definer set search_path = ''
as $$
  select (select auth.jwt()->>'aal') = 'aal2' and exists (
    select 1 from public.stack_members
    where user_id = (select auth.uid()) and active
  );
$$;
revoke all on function stack_private.has_order_access() from public;
grant execute on function stack_private.has_order_access() to authenticated;

create policy stack_members_read on public.stack_members for select to authenticated
using ((active and user_id = (select auth.uid())) or (select stack_private.has_order_access()));
create policy stack_orders_read on public.stack_orders for select to authenticated
using ((select stack_private.has_order_access()));
create policy stack_orders_add on public.stack_orders for insert to authenticated
with check ((select stack_private.has_order_access()));
create policy stack_orders_edit on public.stack_orders for update to authenticated
using ((select stack_private.has_order_access()))
with check ((select stack_private.has_order_access()));
create policy stack_history_read on public.stack_order_history for select to authenticated
using ((select stack_private.has_order_access()));

create function stack_private.stamp_order() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;

create function stack_private.record_order() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  member_name text;
  previous_status text;
begin
  select display_name into strict member_name
    from public.stack_members where user_id = auth.uid() and active;
  if tg_op = 'UPDATE' then previous_status := old.status; end if;
  insert into public.stack_order_history (order_id, actor_id, actor_name, old_status, new_status)
    values (new.id, auth.uid(), member_name, previous_status, new.status);
  return null;
end;
$$;
revoke all on function stack_private.stamp_order(), stack_private.record_order() from public;

create trigger stack_stamp_order before update on public.stack_orders
  for each row execute function stack_private.stamp_order();
create trigger stack_record_order after insert or update on public.stack_orders
  for each row execute function stack_private.record_order();

commit;
