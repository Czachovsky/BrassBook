-- Migracja: sprzedaż broni.
-- Uruchom w Supabase SQL Editor na istniejącej bazie.

alter table weapons add column if not exists sale_date date;
alter table weapons add column if not exists sale_price numeric(10, 2);
