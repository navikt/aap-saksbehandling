# Frontend for saksbehandling av AAP (Kelvin)

Dette er frontend-applikasjonen for saksbehandling av arbeidsavklaringspenger (AAP) i Nav.

## Førstegangsoppsett

Dette oppsettet forutsetter at du har følgende programvare installert:

- Node.js
- `pnpm`
- Docker med colima og docker-compose (evt. podman og podman-compose i Ubuntu)

Det anbefales å bruke [mise](https://mise.jdx.dev/getting-started.html) for å håndtere `pnpm` og `node`.
Alternativt kan du installere pnpm manuelt: https://pnpm.io/installation

### Førstegangsoppsett med oppsettskript

Alternativt kan du kjøre oppsettskriptet. Det installerer `mise` med brew, kjører `mise install` og setter opp en `tokenHelper` for pnpm, slik at tokenet hentes fra en sikker kilde (for eksempel `security` eller `pass`) og aldri lagres i fil.

**OBS:** Oppsettskript forutsetter at github token er satt opp, se **Sett opp GitHub token**

```bash
./scripts/bruk-mise-med-tokenhelper.sh
```

Oppsettskript oppretter

- `~/.local/bin/gh-npm-token`
- `~/Library/Preferences/pnpm` på macOS eller `~/.config/pnpm/auth.ini` på linux

`gh-npm-token` sender tokenet til stdout, og kan endres hvis annen token kilde enn keychain ønskes (eks. environment variabel direkte). pnpm 12 leser ikke `NODE_AUTH_TOKEN` direkte. Verdien må gå via `gh-npm-token` (eller `${NODE_AUTH_TOKEN}` i `auth.ini`).

### Sett opp GitHub token

> ⚠️ **OBS:** Dette steget er nødvendig for å kunne installere avhengigheter fra Navikt Github Package Registry.
> Hvis noe feiler med `unauthorized` eller `403`, sjekk at du har et gyldig token og oppsett.

Du finner bruksanvisning for oppsett av GitHub token her:
[AAP Sysdoc - Frontend](https://aap-sysdoc.ansatt.nav.no/teknisk/frontend)

### Prettier og linting

Prosjektet bruker prettier og eslint. Skru gjerne på "Automatic configuration" for disse i din IDE.

For at pre-commit hooks for linting og formatering skal kunne kjøre, må du sette opp Husky med følgende kommando (trengs
bare én gang):

```bash
  pnpm exec husky
```

## Kjøre opp lokalt mot lokal backend

1. Kopier `.env-template` til `.env.local`:
   ```bash
   cp .env-template .env.local
   ```
2. Installer avhengigheter og start applikasjonen:
   ```bash
   pnpm install
   pnpm dev
   ```
   Applikasjonen skal nå være tilgjengelig i nettleseren på http://localhost:3000 \
   **OBS:** Husk å starte backend-tjenestene lokalt også, etter egen oppskrift.

## Kjøre opp lokalt mot devmiljø

1. Initialiser .env.local med verdier fra localauth
   ```bash
   ./init-localauth.sh
   ```
2. Start Wonderwall:
   ```bash
   colima start
   docker-compose up -d
   ```
3. Installer avhengigheter og start applikasjonen:
   ```bash
    pnpm install
    pnpm dev:gcp
   ```
   Applikasjonen skal nå være tilgjengelig i nettleseren på http://localhost:4000

### Teste postmottak lokalt

Kjør opp postmottak med TestApp. Den skal starte på port 8070. Husk å oppdatere `.env.local` med

```env
POSTMOTTAK_API_BASE_URL="http://localhost:8070"
POSTMOTTAK_API_SCOPE="dev-gcp:aap:postmottak-backend"
```

Deretter, det logges i postmottak i TestApp, referansen på en dummy-behandling. Se i loggene og se etter referansen.
Naviger deretter inn på `http://localhost:3000/postmottak/<referansen>/`.

## Rydd opp før ny oppstart

Dersom du opplever rare feilmeldinger kan det hende at ting er kjørt opp i feil rekkefølge eller at noe har hengt seg
opp.
Disse kommandoene kan hjelpe deg med å rydde opp før du prøver på nytt:

```bash
    docker-compose down
```

```bash
    pkill -9 ^next-server
```

## Diverse nyttige kommandoer

### Kjøring av tester

For å kjøre tester lokalt, bruk følgende kommando:

```bash
  pnpm test
```

### Generering av typer

Prosjektet bruker openapi-typescript for å generere TypeScript-typer basert på typer fra backend.
For å generere typer for behandlingsflyt, postmottak og oppgave lokalt, kjør følgende kommando for hver applikasjon:

```bash
  pnpm gentypes:behandlingsflyt
  pnpm gentypes:postmottak
  pnpm gentypes:oppgave
```

Eller kjør alle tre samtidig (krever at alle tre backends kjører lokalt):

```bash
  pnpm gentypes:all
```

**OBS:** Dette krever at respektive backend kjører lokalt (behandlingsflyt på port 8080, postmottak på port 8070
og oppgave på port 8084). Typene for aap-statistikk ligger fortsatt i en egen pakke og hentes med pnpm install.

### Oppdatere avhengigheter

Vanlig installasjon bruker `pnpm-lock.yaml` uten å endre den. Når du har endret avhengigheter i `package.json`,
oppdaterer du låsefilen med:

```bash
  pnpm install --no-frozen-lockfile
```

## Umami-sporing: navnekonvensjon

Umami-hendelser navngis etter mønsteret `<KONTEKST>_<HANDLING>[_<DETALJ>]` i `SCREAMING_SNAKE_CASE`, typet med
template literal types der mulig i stedet for flate string-unions. Umami-typene ligger i `lib/utils/umami/`, én fil
per måletype (`varighet.ts`, `hendelserVarighet.ts`, `lenkeKlikk.ts`, `navigering.ts`), uten en samlende barrel-fil —
importer direkte fra riktig undermodul, f.eks. `import { loggUmamiVarighet } from 'lib/utils/umami/varighet'`.

Eksempler på faktiske eventer sendt til Umami:

```json
// loggUmamiVarighet("STEG_YRKESSKADE_VARIGHET", start, stop)
{
  "type": "VARIGHET",
  "name": "STEG_YRKESSKADE_VARIGHET",
  "varighet_sekunder": 42
}

// loggUmamiEksternLenkeKlikk("BESLUTTER", "Se vedtak i Gosys", "https://gosys...")
{
  "type": "LENKE_KLIKK",
  "name": "EKSTERN_LENKE_KLIKK",
  "lenketekst": "Se vedtak i Gosys",
  "destinasjon": "https://gosys...",
  "steg": "BESLUTTER"
}
```

## Kode generert av GitHub Copilot

Dette repoet bruker GitHub Copilot til å generere kode.

## Henvendelser

Spørsmål knyttet til koden eller prosjektet kan stilles som issues her på GitHub.

## For Nav-ansatte

Interne henvendelser kan sendes via Slack i kanalen #team-aap-åpen
