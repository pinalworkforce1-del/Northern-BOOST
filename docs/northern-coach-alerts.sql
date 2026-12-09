
create schema if not exists northern_alert_private;
revoke all on schema northern_alert_private from public,anon,authenticated;
create table public.boost_northern_coach_alert_queue (
 id uuid primary key default gen_random_uuid(), journey_id uuid not null, event_key text not null, title text not null,
 recipient_email text not null, notification_type text not null, created_at timestamptz not null default now(),
 status text not null default 'queued' check(status in ('queued','reserved','sent','failed','unknown','disabled')),
 processed_at timestamptz, provider_id text, unique(journey_id,event_key)
);
alter table public.boost_northern_coach_alert_queue enable row level security;
revoke all on public.boost_northern_coach_alert_queue from public,anon,authenticated;
grant select,insert,update on public.boost_northern_coach_alert_queue to service_role;
create table public.boost_northern_alert_config (id boolean primary key check(id), token_hash text not null);
alter table public.boost_northern_alert_config enable row level security;
revoke all on public.boost_northern_alert_config from public,anon,authenticated;
grant select on public.boost_northern_alert_config to service_role;
do $$
declare tok text := encode(extensions.gen_random_bytes(32),'hex');
begin
 perform vault.create_secret(tok,'northern_coach_alert_scheduler_v1','Northern-only coach alert scheduler');
 insert into public.boost_northern_alert_config values(true,encode(extensions.digest(tok,'sha256'),'hex'));
end $$;
create function northern_alert_private.enqueue(jid uuid, ek text, ttl text, nt text) returns void
language plpgsql security definer set search_path='' as $$
declare coach text; pname text; new_id uuid;
begin
 select lower(s.email),j.participant_name into coach,pname
 from public.boost_journeys j join public.boost_participant_assignments a on a.journey_id=j.id and a.area='northern'
 join public.boost_staff_access s on lower(s.email)=lower(a.primary_staff_email)
 where j.id=jid and j.region='Northern Arizona' and s.active and s.can_northern and s.email_notifications
 limit 1;
 if coach is null then return; end if;
 insert into public.boost_northern_coach_alert_queue(journey_id,event_key,title,recipient_email,notification_type)
 values(jid,ek,ttl,coach,nt) on conflict(journey_id,event_key) do nothing returning id into new_id;
 if new_id is not null then
 insert into public.boost_staff_notifications(recipient_email,area,journey_id,event_key,notification_type,title,body,email_status)
 values(coach,'northern',jid,ek,nt,ttl,coalesce(nullif(trim(pname),''),'A BOOST participant')||' — '||ttl,'disabled')
 on conflict(recipient_email,area,journey_id,event_key) do update set email_status='disabled'
 where boost_staff_notifications.email_status='pending';
 end if;
end $$;
revoke all on function northern_alert_private.enqueue(uuid,text,text,text) from public,anon,authenticated;
create function northern_alert_private.capture_journey() returns trigger language plpgsql security definer set search_path='' as $$
declare before_data jsonb; after_data jsonb; step text; title text;
begin
 if new.region is distinct from 'Northern Arizona' then return new; end if;
 before_data:=case when tg_op='INSERT' then '{}'::jsonb else coalesce(old.journey_data,'{}'::jsonb) end;
 after_data:=coalesce(new.journey_data,'{}'::jsonb);
 for step,title in select * from (values
 ('module1','Module 1 — Discover'),('module2','Module 2 — Reality Check'),('module3','Module 3 — Career Mobility'),('module4','Module 4 — Decide'),
 ('coachAppointmentPrep','Coach Appointment Prep'),('skillmobility','Finding Yourself in Work'),('jobsearch','48-Hour Job Search Strategy'),('financial','Build Strong Financial Habits'),('ai','AI & You')) as v(k,t)
 loop
 if (case when step='ai' then coalesce(after_data#>>'{progress,ai}'='complete',false) or coalesce(after_data#>>'{progress,careerAi}'='complete',false) else coalesce(after_data#>>array['progress',step]='complete',false) end)
 and not (case when step='ai' then coalesce(before_data#>>'{progress,ai}'='complete',false) or coalesce(before_data#>>'{progress,careerAi}'='complete',false) else coalesce(before_data#>>array['progress',step]='complete',false) end) then
 perform northern_alert_private.enqueue(new.id,step||'_complete',title||' completed','module_completed');
 end if;
 end loop;
 return new;
end $$;
revoke all on function northern_alert_private.capture_journey() from public,anon,authenticated;
create trigger zz_northern_coach_alert_journey after insert or update of journey_data on public.boost_journeys for each row execute function northern_alert_private.capture_journey();
create function northern_alert_private.capture_event() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.area='northern' and new.event_type in ('industry_completed','boost_completed') then
 perform northern_alert_private.enqueue(new.journey_id,new.event_key,case when new.event_type='industry_completed' then 'Applied Career Experience completed' else 'BOOST pathway completed' end,new.event_type);
 end if;
 return new;
end $$;
revoke all on function northern_alert_private.capture_event() from public,anon,authenticated;
create trigger zz_northern_coach_alert_event after insert on public.boost_activity_events for each row execute function northern_alert_private.capture_event();
create function northern_alert_private.r2w_stage(p jsonb,st text) returns boolean language sql immutable set search_path='' as $$
 select case st
 when 'basecamp' then not exists(select 1 from generate_series(1,12) i where coalesce(p#>>array['sceneSelections',i::text],'') !~ '^[A-D]$')
 when 'resume' then p#>'{resumeBuilder,complete}'='true'::jsonb and not exists(select 1 from generate_series(21,25) i where coalesce(p#>>array['sceneSelections',i::text],'') !~ '^[A-D]$')
 when 'interview' then p#>'{jacquelineInterview,verifiedComplete}'='true'::jsonb and not exists(select 1 from generate_series(31,35) i where coalesce(p#>>array['sceneSelections',i::text],'') !~ '^[A-D]$')
 else false end
$$;
revoke all on function northern_alert_private.r2w_stage(jsonb,text) from public,anon,authenticated;
create function northern_alert_private.capture_r2w() returns trigger language plpgsql security definer set search_path='' as $$
declare jid uuid; b jsonb; a jsonb; st text; ttl text;
begin
 select j.id into jid from public.boost_journeys j join public.boost_northern_ready2work_access r on r.journey_id=j.id and r.participant_id=new.participant_id and r.enabled where j.user_id=new.participant_id and j.region='Northern Arizona' limit 1;
 if jid is null then return new; end if;
 b:=case when tg_op='INSERT' then '{}'::jsonb else coalesce(old.progress_json,'{}'::jsonb) end;
 a:=coalesce(new.progress_json,'{}'::jsonb);
 for st,ttl in select * from (values ('basecamp','Soft Skills Basecamp'),('resume','Resume Retreat'),('interview','Interview Landing')) v(k,t) loop
 if coalesce(northern_alert_private.r2w_stage(a,st),false) and not coalesce(northern_alert_private.r2w_stage(b,st),false) then
 perform northern_alert_private.enqueue(jid,'r2w_'||st||'_complete',ttl||' completed','module_completed');
 end if;
 end loop;
 if northern_alert_private.r2w_stage(a,'basecamp') and northern_alert_private.r2w_stage(a,'resume') and northern_alert_private.r2w_stage(a,'interview') and not coalesce(northern_alert_private.r2w_stage(b,'basecamp') and northern_alert_private.r2w_stage(b,'resume') and northern_alert_private.r2w_stage(b,'interview'),false) then
 perform northern_alert_private.enqueue(jid,'r2w_requirements_complete','Ready 2 Work activities completed','module_completed');
 end if;
 return new;
end $$;
revoke all on function northern_alert_private.capture_r2w() from public,anon,authenticated;
create trigger zz_northern_coach_alert_r2w after insert or update of progress_json on public.boost_northern_ready2work_progress for each row execute function northern_alert_private.capture_r2w();
create function public.claim_northern_coach_alerts(p_token text) returns setof public.boost_northern_coach_alert_queue language plpgsql security invoker set search_path='' as $$
declare capacity integer;
begin
 if not exists(select 1 from public.boost_northern_alert_config where id and token_hash=encode(extensions.digest(coalesce(p_token,''),'sha256'),'hex')) then raise exception 'Forbidden' using errcode='42501'; end if;
 perform pg_advisory_xact_lock(hashtext('northern_coach_alerts'));
 select greatest(0,least(3,10-count(*)::integer)) into capacity from public.boost_northern_coach_alert_queue where status in ('reserved','sent','failed','unknown') and processed_at>now()-interval '24 hours';
 update public.boost_northern_coach_alert_queue set status='disabled',processed_at=now() where status='queued' and created_at<now()-interval '24 hours';
 return query update public.boost_northern_coach_alert_queue q set status='reserved',processed_at=now()
 where q.id in (select x.id from public.boost_northern_coach_alert_queue x where x.status='queued' order by x.created_at limit capacity for update skip locked) returning q.*;
end $$;
revoke all on function public.claim_northern_coach_alerts(text) from public,anon,authenticated;
grant execute on function public.claim_northern_coach_alerts(text) to service_role;
notify pgrst,'reload schema';
