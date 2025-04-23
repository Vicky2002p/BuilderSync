-- Create adminprofiles table
create table adminprofiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  name text,
  email text not null,
  image text, -- URL for profile image
  created_at timestamp with time zone default now()
);

-- Create companies table
create table companies (
  id uuid primary key default uuid_generate_v4(),
  admin_id uuid not null references adminprofiles(id) on delete cascade,
  name text not null,
  description text,
  created_at timestamp with time zone default now()
);

-- Create projects table
create table projects (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  name text not null,
  location text,
  floors integer,
  created_at timestamp with time zone default now()
);

-- Enable Row-Level Security
alter table adminprofiles enable row level security;
alter table companies enable row level security;
alter table projects enable row level security;

-- Admin Profiles policies
create policy "Admins can read their profile" on adminprofiles
  for select using (auth.uid() = user_id);

create policy "Admins can create their profile" on adminprofiles
  for insert with check (auth.uid() = user_id);

create policy "Admins can update their profile" on adminprofiles
  for update using (auth.uid() = user_id);

-- Companies policies
create policy "Admins can read their companies" on companies
  for select using (
    exists (
      select 1 from adminprofiles
      where adminprofiles.id = companies.admin_id
      and adminprofiles.user_id = auth.uid()
    )
  );

create policy "Admins can create companies" on companies
  for insert with check (
    exists (
      select 1 from adminprofiles
      where adminprofiles.id = companies.admin_id
      and adminprofiles.user_id = auth.uid()
    )
  );

create policy "Admins can update their companies" on companies
  for update using (
    exists (
      select 1 from adminprofiles
      where adminprofiles.id = companies.admin_id
      and adminprofiles.user_id = auth.uid()
    )
  );

-- Projects policies
create policy "Admins can read company projects" on projects
  for select using (
    exists (
      select 1 from companies
      join adminprofiles on companies.admin_id = adminprofiles.id
      where companies.id = projects.company_id
      and adminprofiles.user_id = auth.uid()
    )
  );

create policy "Admins can create company projects" on projects
  for insert with check (
    exists (
      select 1 from companies
      join adminprofiles on companies.admin_id = adminprofiles.id
      where companies.id = projects.company_id
      and adminprofiles.user_id = auth.uid()
    )
  );

create policy "Admins can update company projects" on projects
  for update using (
    exists (
      select 1 from companies
      join adminprofiles on companies.admin_id = adminprofiles.id
      where companies.id = projects.company_id
      and adminprofiles.user_id = auth.uid()
    )
  );

-- Trigger to auto-create admin profile on sign-up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.adminprofiles (user_id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();