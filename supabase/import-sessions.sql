-- Import wpisów strzelań z Excela (2026-07-06).
-- Przypisuje wpisy do jedynego usera i jedynej broni w bazie.

with u as (select id from auth.users limit 1),
     w as (select id from weapons limit 1)
insert into range_sessions (user_id, weapon_id, session_date, rounds_fired)
select u.id, w.id, t.d::date, t.r
from u, w, (values
  ('2025-12-20', 100),
  ('2025-12-26', 200),
  ('2026-01-17', 144),
  ('2026-01-18', 100),
  ('2026-02-18', 150),
  ('2026-02-22', 100),
  ('2026-04-13', 400),
  ('2026-04-19', 150),
  ('2026-04-21', 400),
  ('2026-06-28', 200)
) as t(d, r)
returning session_date, rounds_fired;
