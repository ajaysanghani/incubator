-- Idea Bank: two more products (idea-bank-series-a, idea-bank-series-b) use i2ii_purchases.
-- Same signatures as before, so the existing grants stay in place.

-- "Guide bought" must mean the guide, not any purchase.
create or replace function public.i2ii_admin_submissions(p jsonb, p_limit integer, p_offset integer)
returns jsonb language sql stable set search_path = '' as $$
  with matched as (
    select s.*, g.paid as guide_bought
    from public.i2ii_submissions s
    cross join lateral (select exists (
      select 1 from public.i2ii_purchases x
      where x.payment_status = 'paid' and x.product_code = 'pre-incubation-guide'
        and (x.submission_id = s.id or x.email = s.email)) as paid) g
    where (p->>'q' is null or position(lower(p->>'q') in
            lower(s.full_name || ' ' || s.email || ' ' || s.idea_name || ' ' || s.reference_number)) > 0)
      and (p->>'category' is null or s.industry_category = p->>'category')
      and (p->>'stage' is null or s.venture_stage = p->>'stage')
      and (p->>'city' is null or position(lower(p->>'city') in lower(s.city)) > 0)
      and (p->>'state' is null or s.state = p->>'state')
      and (p->>'status' is null or s.submission_status = p->>'status')
      and (p->>'guide' is null or g.paid = (p->>'guide' = 'bought'))
  )
  select jsonb_build_object(
    'total', (select count(*) from matched),
    'rows', coalesce((select jsonb_agg(to_jsonb(m) - 'client_token' order by m.created_at desc)
      from (select * from matched order by created_at desc limit p_limit offset p_offset) m),
      '[]'::jsonb))
$$;

-- Link recovery covers every product, so repeat attempts at one must not push out another.
create or replace function public.i2ii_purchases_for_email(p_email text) returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(x) - 'attempt' order by x.created_at desc), '[]'::jsonb)
  from (select * from (
      select *, row_number() over (partition by product_code
        order by (payment_status = 'paid') desc, created_at desc) as attempt
      from public.i2ii_purchases where email = p_email) ranked
    where attempt <= 10) x
$$;
