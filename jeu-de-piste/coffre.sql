-- =====================================================================
-- JEU DE PISTE À DEUX — le coffre (à coller UNE SEULE FOIS dans Supabase,
-- menu « SQL Editor », puis bouton « Run »)
-- Il garde les invitations et les photos jusqu'à ce que l'autre les ouvre.
-- Tout y arrive déjà chiffré par le téléphone : Supabase ne peut rien lire.
-- Les tables sont dans un espace privé. On n'y accède que par les trois
-- fonctions ci-dessous, en connaissant l'adresse secrète de la boîte.
-- =====================================================================
create schema if not exists jeu_piste;
revoke all on schema jeu_piste from public, anon, authenticated;

-- une boîte par jeu ; « jeton » prouve qu'on en est l'auteur
create table if not exists jeu_piste.boites (
  id    text primary key,
  jeton text not null,
  maj   timestamptz not null default now()
);
create index if not exists boites_maj_idx on jeu_piste.boites (maj);
create table if not exists jeu_piste.contenus (
  boite   text not null references jeu_piste.boites (id) on delete cascade,
  nom     text not null,
  donnees text not null,
  primary key (boite, nom)
);
alter table jeu_piste.boites   enable row level security;
alter table jeu_piste.contenus enable row level security;

-- Déposer : crée la boîte la première fois, ensuite seul son auteur peut la changer
create or replace function public.jeu_piste_poser(p_boite text, p_jeton text, p_nom text, p_donnees text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_jeton text;
begin
  if p_boite !~ '^[0-9a-f]{64}$' or p_jeton !~ '^[0-9a-f]{64}$' or p_nom !~ '^[a-z0-9]{1,24}$'
     or p_donnees is null or length(p_donnees) > 900000 then return false; end if;
  -- ménage : une boîte oubliée depuis 60 jours est effacée
  delete from jeu_piste.boites where maj < now() - interval '60 days';
  -- garde-fou : jamais plus de 300 Mo en tout, pour rester dans l'offre gratuite
  if pg_catalog.pg_total_relation_size('jeu_piste.contenus') > 300000000 then return false; end if;
  insert into jeu_piste.boites (id, jeton) values (p_boite, p_jeton) on conflict (id) do nothing;
  select jeton into v_jeton from jeu_piste.boites where id = p_boite for update;
  if v_jeton is distinct from p_jeton then return false; end if;
  if (select count(*) from jeu_piste.contenus where boite = p_boite and nom <> p_nom) >= 40 then return false; end if;
  insert into jeu_piste.contenus (boite, nom, donnees) values (p_boite, p_nom, p_donnees)
    on conflict (boite, nom) do update set donnees = excluded.donnees;
  update jeu_piste.boites set maj = now() where id = p_boite;
  return true;
end $$;

-- Prendre : il faut connaître l'adresse exacte de la boîte (impossible à deviner)
create or replace function public.jeu_piste_prendre(p_boite text, p_nom text)
returns text language sql stable security definer set search_path = '' as $$
  select donnees from jeu_piste.contenus where boite = p_boite and nom = p_nom;
$$;

-- Vider : l'auteur efface tout
create or replace function public.jeu_piste_vider(p_boite text, p_jeton text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  delete from jeu_piste.boites where id = p_boite and jeton = p_jeton;
  return found;
end $$;

revoke all on function public.jeu_piste_poser(text, text, text, text), public.jeu_piste_prendre(text, text), public.jeu_piste_vider(text, text) from public;
grant execute on function public.jeu_piste_poser(text, text, text, text), public.jeu_piste_prendre(text, text), public.jeu_piste_vider(text, text) to anon, authenticated;
notify pgrst, 'reload schema';
