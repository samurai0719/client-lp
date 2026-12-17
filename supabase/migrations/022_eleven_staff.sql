-- ============================================================
-- 株式会社イレブン様の顧客管理：スタッフ（顔・名前）／ログイン状況／対応中
-- Supabase SQL Editor で実行してください（何度実行しても安全）
-- ============================================================
--
-- ログインは会社で1つの共通アカウントのまま。各スマホ・PCで最初に「自分」を選ぶ（作る）と、
-- その端末からの操作はその人として記録される。
--   crm_staff          … スタッフ（名前・似顔絵の設定・最後に見えた時刻と端末）
--   crm_lead_handling  … いま誰がそのお客様に対応しているか（電話をかけると自動で入る）
--   lead_activities / lead_notes の staff_id … 誰が記録したか
-- 高長建設の画面・データには影響しない（列は空のまま）。
-- ============================================================

create table if not exists crm_staff (
  id uuid primary key default gen_random_uuid(),
  company text not null check (company in ('takanaga','eleven')),
  name text not null check (char_length(name) between 1 and 20),
  avatar jsonb not null default '{}'::jsonb,
  last_seen_at timestamptz,
  last_path text,
  last_device text,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists crm_staff_company_idx on crm_staff(company);

create table if not exists crm_lead_handling (
  lead_id uuid primary key references leads(id) on delete cascade,
  company text not null check (company in ('takanaga','eleven')),
  staff_id uuid not null references crm_staff(id) on delete cascade,
  kind text not null default 'manual' check (kind in ('call','manual')),
  started_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index if not exists crm_lead_handling_company_idx on crm_lead_handling(company);

alter table lead_activities add column if not exists staff_id uuid references crm_staff(id) on delete set null;
alter table lead_notes      add column if not exists staff_id uuid references crm_staff(id) on delete set null;

-- アプリはサーバー側（service role）からだけ読み書きする。ブラウザから直接は触れない。
alter table crm_staff enable row level security;
alter table crm_lead_handling enable row level security;
