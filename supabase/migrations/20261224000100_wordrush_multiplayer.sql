-- WordRush multiplayer schema for isolated local Supabase E2E runs.
create extension if not exists pgcrypto with schema extensions;

create table public.wr_rooms (
  id uuid primary key default gen_random_uuid(),
  room_code text not null unique check (room_code ~ '^[A-Z0-9]{6}$'),
  host_player_id uuid,
  genre text not null,
  difficulty text not null check (difficulty in ('Easy','Normal','Hard')),
  status text not null default 'lobby' check (status in ('lobby','in_progress','completed','cancelled')),
  total_rounds integer not null default 10 check (total_rounds=10),
  current_round integer not null default 0 check (current_round between 0 and 10),
  created_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz
);

create table public.wr_players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.wr_rooms(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 24),
  token_hash text not null unique,
  is_host boolean not null default false,
  score integer not null default 0 check (score >= 0),
  correct_count integer not null default 0 check (correct_count between 0 and 10),
  average_response_ms bigint,
  joined_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  unique(id,room_id),
  unique(room_id,display_name)
);

alter table public.wr_rooms add constraint wr_rooms_host_player_fk
  foreign key(host_player_id) references public.wr_players(id) on delete set null;

create table public.wr_rounds (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.wr_rooms(id) on delete cascade,
  round_number integer not null check (round_number between 1 and 10),
  answer text not null,
  hint text not null,
  started_at timestamptz not null,
  ends_at timestamptz not null,
  ended_at timestamptz,
  check (ends_at > started_at),
  unique(room_id,round_number)
);

create table public.wr_submissions (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.wr_rooms(id) on delete cascade,
  round_id uuid not null references public.wr_rounds(id) on delete cascade,
  player_id uuid not null references public.wr_players(id) on delete cascade,
  guess text not null,
  is_correct boolean not null,
  submission_order integer,
  points_awarded integer not null default 0 check (points_awarded >= 0),
  response_ms bigint,
  submitted_at timestamptz not null default now(),
  foreign key(player_id,room_id) references public.wr_players(id,room_id),
  unique(round_id,player_id,submission_order)
);

create table public.wr_room_word_packs (
  room_id uuid not null references public.wr_rooms(id) on delete cascade,
  round_number integer not null check (round_number between 1 and 10),
  genre text not null,
  difficulty text not null check (difficulty in ('Easy','Normal','Hard')),
  word text not null,
  meaning text not null,
  hint text not null,
  familiarity_score smallint not null default 3 check (familiarity_score between 1 and 5),
  source text not null default 'curated',
  created_at timestamptz not null default now(),
  primary key(room_id,round_number),
  unique(room_id,word)
);

create table public.wr_used_words (
  genre text not null,
  word text not null,
  used_at timestamptz not null default now(),
  primary key(genre,word)
);

create table public.wr_word_bank (
  id uuid primary key default gen_random_uuid(),
  genre text not null,
  difficulty text not null check (difficulty in ('Easy','Normal','Hard')),
  word text not null check (word ~ '^[A-Z]{3,18}$'),
  meaning text not null,
  hint text not null,
  familiarity_score smallint not null default 3 check (familiarity_score between 1 and 5),
  source text not null default 'curated',
  last_used_at timestamptz,
  created_at timestamptz not null default now(),
  unique(genre,difficulty,word)
);

create index wr_players_room_joined_idx on public.wr_players(room_id,joined_at);
create index wr_room_word_packs_genre_idx on public.wr_room_word_packs(genre,difficulty,created_at desc);
create index wr_rounds_room_number_idx on public.wr_rounds(room_id,round_number);
create index wr_submissions_room_player_idx on public.wr_submissions(room_id,player_id);
create index wr_submissions_round_order_idx on public.wr_submissions(round_id,submission_order);
create index wr_used_words_used_at_idx on public.wr_used_words(used_at desc);
create index wr_word_bank_pick_idx on public.wr_word_bank(genre,difficulty,last_used_at);

create or replace function public.wr_create_room(p_code text,p_genre text,p_difficulty text,p_name text,p_token_hash text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare r public.wr_rooms; p public.wr_players;
begin
 if char_length(trim(p_name)) not between 1 and 24 then raise exception 'Enter a name (1–24 characters)'; end if;
 insert into public.wr_rooms(room_code,genre,difficulty) values(upper(p_code),p_genre,p_difficulty) returning * into r;
 insert into public.wr_players(room_id,display_name,token_hash,is_host) values(r.id,trim(p_name),p_token_hash,true) returning * into p;
 update public.wr_rooms set host_player_id=p.id where id=r.id;
 return jsonb_build_object('room_id',r.id,'room_code',r.room_code,'player_id',p.id,'token_hash',p.token_hash,'is_host',true);
end $$;

create or replace function public.wr_join_room(p_code text,p_name text,p_token_hash text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare r public.wr_rooms; p public.wr_players;
begin
 select * into r from public.wr_rooms where room_code=upper(p_code) for update;
 if not found or r.status<>'lobby' then raise exception 'Room not found or already started'; end if;
 if char_length(trim(p_name)) not between 1 and 24 then raise exception 'Enter a name (1–24 characters)'; end if;
 insert into public.wr_players(room_id,display_name,token_hash) values(r.id,trim(p_name),p_token_hash) returning * into p;
 return jsonb_build_object('room_id',r.id,'room_code',r.room_code,'player_id',p.id,'token_hash',p.token_hash,'is_host',false);
end $$;

create or replace function public.wr_start_round(p_room_id uuid,p_player_id uuid,p_token_hash text,p_answer text,p_hint text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare r public.wr_rooms; n int; rr public.wr_rounds;
begin
 select * into r from public.wr_rooms where id=p_room_id for update;
 if not found then raise exception 'Room not found'; end if;
 if r.status='lobby' then
   if not exists(select 1 from public.wr_players where id=p_player_id and room_id=p_room_id and token_hash=p_token_hash and is_host) then raise exception 'Only the host can start'; end if;
   n:=1;
 elsif r.status='in_progress' and r.current_round<10 then
   if not exists(select 1 from public.wr_players where id=p_player_id and room_id=p_room_id and token_hash=p_token_hash) then raise exception 'Player session invalid'; end if;
   if exists(select 1 from public.wr_rounds rr0 where rr0.room_id=p_room_id and rr0.round_number=r.current_round and rr0.ends_at>now() and rr0.ended_at is null and exists(select 1 from public.wr_players p where p.room_id=p_room_id and not exists(select 1 from public.wr_submissions s where s.round_id=rr0.id and s.player_id=p.id and s.is_correct))) then raise exception 'Current round is still active'; end if;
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
 select * into pl from public.wr_players where id=p_player_id and room_id=p_room_id and token_hash=p_token_hash;
 if not found then raise exception 'Player session invalid'; end if;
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

create or replace function public.wr_match_average_times(p_room_id uuid)
returns table(player_id uuid,avg_ms bigint) language sql security definer set search_path=public as $$
 select s.player_id,round(avg(s.response_ms))::bigint
 from public.wr_submissions s where s.room_id=p_room_id and s.is_correct group by s.player_id
$$;

-- All gameplay tables are private to the Edge Function/service role.
alter table public.wr_rooms enable row level security;
alter table public.wr_players enable row level security;
alter table public.wr_rounds enable row level security;
alter table public.wr_submissions enable row level security;
alter table public.wr_room_word_packs enable row level security;
alter table public.wr_used_words enable row level security;
alter table public.wr_word_bank enable row level security;

revoke all on public.wr_rooms,public.wr_players,public.wr_rounds,public.wr_submissions,public.wr_room_word_packs,public.wr_used_words,public.wr_word_bank from anon,authenticated;
grant all on public.wr_rooms,public.wr_players,public.wr_rounds,public.wr_submissions,public.wr_room_word_packs,public.wr_used_words,public.wr_word_bank to service_role;
grant execute on function public.wr_create_room(text,text,text,text,text),public.wr_join_room(text,text,text),public.wr_start_round(uuid,uuid,text,text,text),public.wr_submit_guess(uuid,uuid,uuid,text,text),public.wr_match_average_times(uuid) to service_role;
revoke execute on function public.wr_create_room(text,text,text,text,text),public.wr_join_room(text,text,text),public.wr_start_round(uuid,uuid,text,text,text),public.wr_submit_guess(uuid,uuid,uuid,text,text),public.wr_match_average_times(uuid) from public,anon,authenticated;

-- Match production Realtime publication membership for live room updates.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname='supabase_realtime' and schemaname='public' and tablename='wr_rooms'
  ) then alter publication supabase_realtime add table public.wr_rooms; end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname='supabase_realtime' and schemaname='public' and tablename='wr_players'
  ) then alter publication supabase_realtime add table public.wr_players; end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname='supabase_realtime' and schemaname='public' and tablename='wr_rounds'
  ) then alter publication supabase_realtime add table public.wr_rounds; end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname='supabase_realtime' and schemaname='public' and tablename='wr_submissions'
  ) then alter publication supabase_realtime add table public.wr_submissions; end if;
end $$;
