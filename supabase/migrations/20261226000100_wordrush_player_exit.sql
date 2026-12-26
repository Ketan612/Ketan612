-- WordRush: explicit player exits and active-player-only round progression.
alter table public.wr_players
  add column if not exists status text not null default 'active'
    check (status in ('active','exited')),
  add column if not exists exited_at timestamptz;

create index if not exists wr_players_room_status_joined_idx
  on public.wr_players(room_id,status,joined_at);

create or replace function public.wr_start_round(p_room_id uuid,p_player_id uuid,p_token_hash text,p_answer text,p_hint text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare r public.wr_rooms; n int; rr public.wr_rounds;
begin
 select * into r from public.wr_rooms where id=p_room_id for update;
 if not found then raise exception 'Room not found'; end if;
 if r.status='lobby' then
   if not exists(select 1 from public.wr_players where id=p_player_id and room_id=p_room_id and token_hash=p_token_hash and is_host and status='active') then raise exception 'Only the active host can start'; end if;
   n:=1;
 elsif r.status='in_progress' and r.current_round<10 then
   if not exists(select 1 from public.wr_players where id=p_player_id and room_id=p_room_id and token_hash=p_token_hash and status='active') then raise exception 'Player session invalid or exited'; end if;
   if exists(
     select 1 from public.wr_rounds rr0
     where rr0.room_id=p_room_id and rr0.round_number=r.current_round
       and rr0.ends_at>now() and rr0.ended_at is null
       and exists(
         select 1 from public.wr_players p
         where p.room_id=p_room_id and p.status='active'
           and not exists(select 1 from public.wr_submissions s where s.round_id=rr0.id and s.player_id=p.id and s.is_correct)
       )
   ) then raise exception 'Current round is still active'; end if;
   n:=r.current_round+1;
 else raise exception 'Match is complete'; end if;
 if n=1 then update public.wr_rooms set status='in_progress',started_at=now(),current_round=1 where id=p_room_id;
 else update public.wr_rooms set current_round=n where id=p_room_id; end if;
 insert into public.wr_rounds(room_id,round_number,answer,hint,started_at,ends_at) values(p_room_id,n,upper(p_answer),p_hint,now(),now()+interval '60 seconds') returning * into rr;
 return jsonb_build_object('round',n,'ends_at',rr.ends_at);
end $$;

create or replace function public.wr_submit_guess(p_room_id uuid,p_round_id uuid,p_player_id uuid,p_token_hash text,p_guess text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare rr public.wr_rounds; pl public.wr_players; ord int; pts int; ok boolean; existing int;
begin
 select * into pl from public.wr_players where id=p_player_id and room_id=p_room_id and token_hash=p_token_hash and status='active';
 if not found then raise exception 'Player session invalid or exited'; end if;
 select * into rr from public.wr_rounds where id=p_round_id and room_id=p_room_id;
 if not found or rr.ends_at<=now() or rr.ended_at is not null then raise exception 'Round is over'; end if;
 select count(*) into existing from public.wr_submissions where round_id=p_round_id and player_id=p_player_id and is_correct;
 if existing>0 then raise exception 'You already solved this word'; end if;
 ok:=upper(trim(p_guess))=rr.answer; ord:=null; pts:=0;
 if ok then
   perform pg_advisory_xact_lock(hashtext(p_round_id::text));
   select coalesce(max(submission_order),0)+1 into ord from public.wr_submissions where round_id=p_round_id and is_correct;
   pts:=greatest(70,100-(ord-1)*5);
 end if;
 insert into public.wr_submissions(room_id,round_id,player_id,guess,is_correct,submission_order,points_awarded,response_ms)
 values(p_room_id,p_round_id,p_player_id,upper(trim(p_guess)),ok,ord,pts,(extract(epoch from (now()-rr.started_at))*1000)::bigint);
 if ok then update public.wr_players set score=score+pts,correct_count=correct_count+1 where id=p_player_id; end if;
 return jsonb_build_object('correct',ok,'order',ord,'points',pts);
end $$;

grant execute on function public.wr_start_round(uuid,uuid,text,text,text),public.wr_submit_guess(uuid,uuid,uuid,text,text) to service_role;
revoke execute on function public.wr_start_round(uuid,uuid,text,text,text),public.wr_submit_guess(uuid,uuid,uuid,text,text) from public,anon,authenticated;
