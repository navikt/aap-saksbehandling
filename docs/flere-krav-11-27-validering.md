# Validering av flere krav og avslag § 11-27

Plan for å fordele validering mellom aap-behandlingsflyt (backend) og aap-saksbehandling (frontend). Skrevet slik at begge repoene kan lese den. Status: forslag, ingenting er implementert.

## Problem

Frontend på branchen `flere-krav-11-27/fe-3-info-og-validering` har kopiert backendreglene K1–K4 fra `KravValidering.kt`, med lik feilmelding. Reglene må da vedlikeholdes to steder. Frontend må i tillegg utlede tilstand (søknader uten kravvurdering, mottatt-dato, overstyrt mulig rett fra) som backend allerede har tilgjengelig ved løsning.

## Beslutning

Backend er fasit for forretningsreglene. Frontend validerer bare det som er enkelt, kun avhenger av skjemaets egen tilstand og aldri kan være strengere enn backend. Det som slipper gjennom, avvises av backend, og frontend viser den lesbare meldingen fra `UgyldigForespørselException`.

Ingen endring i backend er nødvendig for dette. En strukturert feilkontrakt er vurdert og utsatt (se «Mulig senere utvidelse»).

## Fakta som planen bygger på

Verifisert i kode (kilder nederst):

- K1–K4 kjøres i `VurderKravLøser` (KRAV-steget), ikke i § 11-27-løseren.
- A1–A2 (`validerAvslag11_27MotKrav`) og «nytt krav etter foreldreløst avslag» (`validerNyeKravVurdertEtterEndredeKrav`) kjøres i `VurderAvslag11_27Løser`.
- Backend kaster `UgyldigForespørselException` med en lesbar melding, og meldingene nevner søknadsdatoene det gjelder. Responsen har `message` og `code`.
- Frontend viser `message` i en global Alert (`LøsBehovOgGåTilNesteStegStatusAlert`).
- `/grunnlag/avslag-11-27` har allerede `kravSomMåAvslås`, beregnet i backend. Frontend bruker den uten egen regel. Dette er mønsteret vi vil ha: backend beregner utfallet, frontend viser det.

## Forslag

### Frontend (aap-saksbehandling)

**F1. Fjern K2 og K4 fra `kravValidering.ts`.** De trenger utledet tilstand (søknader uten kravvurdering, mottatt-dato, overstyrt mulig rett fra, migrert krav) og er den dyreste delen å speile. Backend dekker dem, og feilen vises i Alert ved innsending.

**F2. Behold K1 og K3 som rene skjemakontroller.**

- K1 «minst ett relevant krav»: teller relevante krav i skjemaet.
- K3 «ikke samme søknadsdato»: sammenligner datoer mellom relevante krav i skjemaet.

Begge er enkle, avhenger bare av skjemaets egen tilstand og endrer seg sjelden. Backend avgjør uansett.

Vilkår for å beholde en frontendregel:

1. Den bruker bare skjemaets tilstand og grunnlaget slik det er, uten egen avledning.
2. Den kan ikke være strengere enn backend. Er du i tvil, gjør den mildere eller fjern den.
3. Den har en kommentar med navnet på backendregelen (`KravValidering.validerRelevanteKrav` eller `validerUlikSøknadsdato`) og en enhetstest.

**F3. Behold påkrevd-felt og betingede felt** i `KravBoks` og `Avslag11_27Vurdering` (tomme felt, dato ikke i fremtiden). Det er utfyllingshjelp, ikke forretningsregler.

**F4. A1–A2 forblir informasjon** fra `kravSomMåAvslås`. Ingen egen frontendregel.

**F5. Fjern frontendtester for K2 og K4.** Backend har allerede `KravValideringTest`. Sjekk at den dekker begge reglene.

### Backend (aap-behandlingsflyt)

Ingen endring kreves. Behold `UgyldigForespørselException`.

Valgfritt, uavhengig av resten: sjekk at feilmeldingene for K2 og K4 er forståelige uten feltkontekst, siden de nå er det eneste saksbehandler ser. Meldingene i dag nevner søknadsdatoene, noe som er nok til å finne kravet.

## Rekkefølge

Én PR i aap-saksbehandling med F1, F2 og F5. Ingen avhengighet til backend.

## Test

- Frontend: tester for K1 og K3 beholdes. Testene for K2 og K4 fjernes.
- Backend: eksisterende `KravValideringTest` er fasit for alle fire reglene.

## Risiko og avveininger

- Saksbehandler ser feil på K2 og K4 først ved innsending, ikke mens de fyller ut. Feilen stopper innsendingen i dag også, så det som endres er hvor tidlig meldingen kommer.
- Feilen vises i en global Alert, ikke ved kravet. Meldingen nevner søknadsdatoene, så kravet er mulig å finne.
- K1 og K3 finnes fortsatt to steder. Vilkårene i F2 holder dette lite.

## Mulig senere utvidelse

Gjør dette bare hvis saksbehandlerne sier at de ikke finner riktig krav, eller hvis flere regler skal speiles i frontend.

- **Strukturert valideringsfeil.** `UgyldigForespørselException` er `final` i `httpklient` 3.0.x, og `code` er en lukket enum (`ApiErrorCode`). `ApiException` er `open`, men `tilApiErrorResponse()` er `final` og gir bare `message` og `code`. Det betyr at en feilkontrakt med `kode` og `kravReferanser` krever en egen klasse som arver `ApiException`, en egen gren i `StatusPagesConfigHelper` og en enum med koder per regel. Frontend kan da lenke feilen til riktig krav i `FormErrorSummary`. Responsen kan være et supersett av dagens, slik at gammel frontend fortsatt virker, og `apiFetch` sender hele bodyen videre. Kostnaden er en ny kontrakt mellom to repoer og endringer i alle kastesteder og tester.
- **Beregnede utfall i grunnlaget.** Legg `kravSomMåVurderes` i `/grunnlag/avslag-11-27`, utledet av samme logikk som `validerNyeKravVurdertEtterEndredeKrav`, etter mønsteret fra `kravSomMåAvslås`. Frontend slipper da `vurdertIBehandling`, som grunnlaget ikke har i dag.
- **Dry-run-endepunkt.** Et `POST .../valider` som kjører løserens validering uten å lagre. Gir feil før innsending uten regelduplisering.

## Ikke verifisert

- Om `KravValideringTest` dekker K2 og K4 godt nok til at frontendtestene kan fjernes (sjekk før F5).
- Om meldingene for K2 og K4 er gode nok til å stå alene. Test med en saksbehandler.

## Kilder

- Frontendregler: `components/behandlinger/krav/kravValidering.ts:10–162`, `components/behandlinger/krav/vurderkrav/VurderKrav.tsx:142–153`, branch `flere-krav-11-27/fe-3-info-og-validering`.
- Backend: `KravValidering.kt:86–189`, `VurderKravLøser.kt:61–64`, `VurderAvslag11_27Løser.kt:61–72`, `StatusPagesConfigHelper.kt:48–51,142–146`.
- Feilhåndtering i frontend: `lib/utils/api.ts:3–12`, `lib/services/apiFetch.ts:61–74`, `LøsBehovOgGåTilNesteStegStatusAlert.tsx:15–32`.
- Biblioteket: `httpklient-3.0.7.jar` (`ApiException`, `ApiErrorRespons`, `ApiErrorCode`, `UgyldigForespørselException`).
