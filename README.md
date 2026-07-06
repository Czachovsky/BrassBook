# BrassBook

Prywatny rejestr broni i amunicji — PWA (React + Vite + TypeScript + Tailwind,
backend: Supabase). Założenia i decyzje projektowe: [opis.md](opis.md).

## Uruchomienie

```bash
npm install
cp .env.example .env   # uzupełnij URL i publishable key z panelu Supabase
npm run dev
```

## Pierwsza konfiguracja Supabase

1. W panelu Supabase otwórz **SQL Editor** i wykonaj zawartość
   [`supabase/schema.sql`](supabase/schema.sql) (tabele + RLS).
2. W **Authentication → Providers** upewnij się, że włączony jest Email.
3. Załóż konto przez ekran logowania aplikacji.

## Skrypty

- `npm run dev` — serwer deweloperski
- `npm run build` — typecheck + build produkcyjny (w `dist/`)
- `npm run preview` — podgląd builda
- `npm run lint` — oxlint

## Struktura

- `src/pages/` — Pulpit (statystyki + wykres), Broń (lista), szczegóły broni
  (strzelania + konserwacja), formularze
- `src/lib/` — klient Supabase, typy, formatowanie (pl-PL / PLN)
- `supabase/schema.sql` — schemat bazy z politykami RLS
