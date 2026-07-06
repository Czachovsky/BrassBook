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

## Otwarte pytania na jutro
- Czy na start robimy jednego usera bez logowania (prościej), czy od razu
  z Supabase Auth (żeby nie przerabiać modelu danych później, gdy dojdzie
  udostępnianie)?
- Czy offline jest potrzebny od razu, czy można zacząć "online-only" i dodać
  cache później?


haslo do projektu supabase - fhcKvJO9llUYUvnf
