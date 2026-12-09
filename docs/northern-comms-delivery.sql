create table public.boost_northern_comms_delivery (
 provider_id uuid primary key,
 delivery_status text not null check(delivery_status in ('delivered','delivery_delayed','bounced','failed','complained','suppressed')),
 event_at timestamptz not null
);
alter table public.boost_northern_comms_delivery enable row level security;
revoke all on public.boost_northern_comms_delivery from public, anon, authenticated;
grant select,insert,update on public.boost_northern_comms_delivery to service_role;
create function public.record_northern_comms_delivery(p_provider_id uuid,p_status text,p_event_at timestamptz) returns void
language sql security invoker set search_path=''
as $$
 insert into public.boost_northern_comms_delivery(provider_id,delivery_status,event_at)
 values(p_provider_id,p_status,p_event_at)
 on conflict(provider_id) do update set delivery_status=excluded.delivery_status,event_at=excluded.event_at
 where
  (case excluded.delivery_status when 'delivery_delayed' then 1 when 'delivered' then 2 when 'complained' then 4 else 3 end)
  > (case boost_northern_comms_delivery.delivery_status when 'delivery_delayed' then 1 when 'delivered' then 2 when 'complained' then 4 else 3 end)
 or ((case excluded.delivery_status when 'delivery_delayed' then 1 when 'delivered' then 2 when 'complained' then 4 else 3 end)
  = (case boost_northern_comms_delivery.delivery_status when 'delivery_delayed' then 1 when 'delivered' then 2 when 'complained' then 4 else 3 end)
  and excluded.event_at>boost_northern_comms_delivery.event_at)
$$;
revoke all on function public.record_northern_comms_delivery(uuid,text,timestamptz) from public,anon,authenticated;
grant execute on function public.record_northern_comms_delivery(uuid,text,timestamptz) to service_role;
notify pgrst,'reload schema';