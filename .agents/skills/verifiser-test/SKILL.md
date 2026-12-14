---
name: verifiser-test
description: Bruk ved skriving og endring av tester, feilretting og verifisering av kodeendringer i aap-saksbehandling.
---

# Tester og verifisering i aap-saksbehandling

- Foretrekk logikk utenfor komponenter og test den separat. Test komponenten når feilen gjelder UI eller skjema.
- Test faktiske situasjoner og observerbar oppførsel. Begrens antallet tester; ikke jag dekningsprosent.
- Legg alltid til eller utvid en regresjonstest ved feilretting. Den skal feile uten rettingen.
- Parametriser bare tester med samme flyt; del opp tester som trenger `if`/`else`.
- Dev-verktøy trenger ikke utstrakt testing, men feilrettinger krever fortsatt en fokusert regresjonstest.
- Bruk Vitest og eksisterende testhjelpere. Kjør målrettede tester og typesjekk, lint og formateringssjekk for endret kode. Oppgi eventuelle blokkeringer.

```bash
pnpm test <testfil-eller-mappe> --reporter=dot
pnpm typecheck
pnpm exec eslint <endrede-ts/tsx-filer>
pnpm exec prettier --check <endrede-filer>
git diff --check
```
