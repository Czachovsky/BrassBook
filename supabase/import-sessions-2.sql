-- Import wpisów strzelań, partia 2 (2026-07-06).
-- Broń wskazana jawnie po id.

with u as (select id from auth.users limit 1)
insert into range_sessions (user_id, weapon_id, session_date, rounds_fired)
select u.id, ' ', t.d::date, t.r
from u, (values
  ('2025-10-28',  50),
  ('2025-11-01',  75),
  ('2025-11-07', 125),
  ('2025-12-20',  80),
  ('2026-01-18', 100),
  ('2026-02-18', 150),
  ('2026-04-12', 200)
) as t(d, r)
returning session_date, rounds_fired;
