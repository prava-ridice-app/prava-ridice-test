# Práva řidiče — TESTOVACÍ verze

Kopie ostré aplikace (`prava-ridice`) pro zkoušení změn, než jdou naostro.

| | ostrá | testovací |
|---|---|---|
| adresa | app.pravaridice.cz | test.pravaridice.cz |
| repozitář | `prava-ridice-app/prava-ridice` | `prava-ridice-app/prava-ridice-test` |
| Supabase | `fmwliouywqklxafttfjm` | `uzdxsjlmfnbvhylopbso` (prava-ridice-test) |

Rozdíly proti ostré verzi (jinak je kód stejný):
- adresa a klíč Supabase vedou do testovacího projektu,
- push upozornění mají vlastní testovací VAPID klíč (soukromá část jen v Supabase secrets testu),
- nahoře je červený štítek TESTOVACÍ VERZE, v titulku „TEST ·“,
- vyhledávače stránku neindexují (`noindex`),
- jiný název aplikace na ploše (PŘ TEST) a jiný název cache v `sw.js`,
- odkazy s kódem v administraci vedou na test.pravaridice.cz.

Postup změn: upravit a vyzkoušet tady → po odsouhlasení přenést do `prava-ridice`.
