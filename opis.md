# BrassBook — założenia aplikacji do zarządzania bronią i amunicją

## Cel aplikacji
Aplikacja do śledzenia własnego arsenału broni: kiedy kupiona, ile amunicji
wystrzelano, kiedy i ile to kosztowało. Osobisty, prywatny rejestr.

## Platforma
**Decyzja: PWA** (Progressive Web App). Apka głównie na własny użytek, z
możliwością udostępnienia komuś w przyszłości (wtedy potrzebne konta —
niewielki dodatkowy nakład pracy dzięki Supabase Auth, patrz niżej).
Działa jak apka (ikona na ekranie głównym), bez App Store, bez limitów
czasowych i przepodpisywania jak przy natywnym sideloadzie na iOS.

## Stack technologiczny
- **Frontend: React + Vite + TypeScript** — wybrany zamiast Angulara,
  mimo że obie technologie są znane. Dla jednoosobowego/małego projektu
  Angular byłby zbyt "ciężki" (moduły, DI, RxJS) w stosunku do potrzeb;
  React + Vite daje mniej boilerplate'u i łatwiej wrócić do projektu po
  przerwie.
- **Backend: Supabase** (bez własnego backendu) — Postgres + Auth + Storage
  z pudełka:
    - Auth — przyda się, gdy apka zostanie komuś udostępniona.
    - Row Level Security (RLS) — izolacja danych między userami załatwiona
      politykami SQL, bez pisania własnej logiki autoryzacji.
    - Storage — zdjęcia broni.
- **Styling: Tailwind** — szybkie stylowanie, dobrze współgra z PWA.
- **PWA setup: `vite-plugin-pwa`** — manifest + service worker.
- **Offline-first — do rozważenia później.** Supabase domyślnie zakłada
  połączenie z internetem. Jeśli offline będzie ważne, rozważyć lokalny
  cache (np. IndexedDB / Dexie) + sync w tle. Na start można pominąć.

## Główne dane / model

### Broń (jednostka broni)
- Nazwa / model
- Kaliber
- Data zakupu
- Cena zakupu
- Zdjęcie (opcjonalnie)
- Notatki (np. numer seryjny, sklep, stan)

### Wpisy strzelania (powiązane z konkretną bronią)
- Data
- Ilość wystrzelanych naboi
- Miejsce (strzelnica) — opcjonalnie
- Notatki (np. co ćwiczone, warunki)

## Statystyki / widoki (pomysły)
- Łączna ilość wystrzelanych naboi na sztukę broni i ogółem
- Wykres wystrzelanych naboi w czasie (np. miesięcznie)
- Koszt łączny (zakup broni + koszt zużytej amunicji, jeśli dodamy cenę/nabój)
- "Ostatnio używana" / "najrzadziej używana" broń

## Dodatkowe pomysły (do rozważenia)
- **Stan amunicji w magazynie** — ile sztuk danego kalibru zostało, z
  ostrzeżeniem gdy mało.
- **Log konserwacji/czyszczenia** — data ostatniego czyszczenia, przypomnienie
  po X strzałów.
- **Historia serwisowa** — naprawy, wymiana części.
- **Przypomnienia** — np. o czyszczeniu, przeglądzie, odnowieniu pozwolenia.
- **Eksport danych** (CSV/PDF) — np. do celów formalnych/ubezpieczeniowych.
- **Backup lokalny** — eksport/import pliku z danymi (ważne przy PWA/offline).
- **Tagi/kategorie broni** (np. pistolet, karabin, myśliwska, sportowa).

## Decyzje (2026-07-06)
- **Auth od razu** — Supabase Auth (e-mail + hasło) od pierwszego dnia,
  model danych z `user_id` + RLS.
- **Online-only na start** — PWA cache'uje tylko statyczne pliki; offline
  (IndexedDB + sync) ewentualnie później.
- **Koszt amunicji**: opcjonalna cena za nabój przy wpisie strzelania.
  Magazyn amunicji (zakupy jako osobna encja) — później.
- **Zakres MVP**: tagi/kategorie broni, wykresy statystyk, log konserwacji
  (z licznikiem strzałów od ostatniego czyszczenia).
- **Zamiast zdjęć** — ikona wg typu broni (pistolet / karabin / strzelba).
  Zdjęcia (Supabase Storage) ewentualnie później.
- **Tylko mobile** — na desktopie (myszka + szeroki ekran) apka pokazuje
  ekran blokady z kodem QR do otwarcia na telefonie (`MobileGate`).

## Konfiguracja Supabase
- Project URL i publishable key — w pliku `.env` (poza gitem, wzór w
  `.env.example`).
- **UWAGA:** hasło do bazy było wcześniej zacommitowane w tym pliku —
  zostało usunięte, ale siedzi w historii gita. **Trzeba je zrotować**
  w panelu Supabase (Settings → Database → Reset database password).

