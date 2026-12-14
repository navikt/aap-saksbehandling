# Validering av flere krav og avslag § 11-27

Plan for å fordele validering mellom aap-behandlingsflyt (backend) og aap-saksbehandling (frontend). Skrevet slik at begge repoene kan lese den. Status: forslag, ingenting er implementert.

## Problem

Frontend på branchen `flere-krav-11-27/fe-3-info-og-validering` har kopiert backendreglene K1–K4 fra `KravValidering.kt`, med lik feilmelding. Reglene må da vedlikeholdes to steder. Frontend må i tillegg utlede tilstand (søknader uten kravvurdering, mottatt-dato, overstyrt mulig rett fra) som backend allerede har tilgjengelig ved løsning.

## Beslutning

Backend er fasit for alle forretningsreglene K1–K4, A1–A2 og foreldreløst avslag. Frontend validerer ingen av dem. Frontend beholder bare påkrevd-felt og betingede felt i skjemaene, og viser den lesbare meldingen fra `UgyldigForespørselException` når backend avviser løsningen.

Ingen endring i backend er nødvendig. En strukturert feilkontrakt er vurdert og utsatt (se «Mulig senere utvidelse»).

## Fakta som planen bygger på

Verifisert i kode (kilder nederst):

- K1–K4 kjøres i `VurderKravLøser` (KRAV-steget), ikke i § 11-27-løseren.
- A1–A2 (`validerAvslag11_27MotKrav`) og «nytt krav etter foreldreløst avslag» (`validerNyeKravVurdertEtterEndredeKrav`) kjøres i `VurderAvslag11_27Løser`.
- Backend kaster `UgyldigForespørselException` med en lesbar melding, og meldingene nevner søknadsdatoene det gjelder. Responsen har `message` og `code`.
- Frontend viser `message` i en global Alert (`LøsBehovOgGåTilNesteStegStatusAlert`).
- `/grunnlag/avslag-11-27` har allerede `kravSomMåAvslås`, beregnet i backend. Frontend bruker den uten egen regel. Dette er mønsteret vi vil ha: backend beregner utfallet, frontend viser det.

## Forslag

### Frontend (aap-saksbehandling)

**F1. Ingen klientvalidering av krav.** `kravValidering.ts` og `byggKravUtkast` er fjernet. K1–K4 avgjøres av backend, og meldingen vises i feilvarselet (`LøsBehovOgGåTilNesteStegStatusAlert`) etter innsending.

**F2. Behold påkrevd-felt og betingede felt** i `KravBoks` og `Avslag11_27Vurdering` (tomme felt, dato ikke i fremtiden). Det er utfyllingshjelp, ikke forretningsregler.

**F3. Infoboksen om krav uten avslag** vises når `grunnlag.harFlereIkkeAvslåtteKrav` er sann, med en generell tekst uten datoer. Den oppdateres ikke mens saksbehandler fyller ut skjemaet. Steget for § 11-27 viser den ferdige listen (`kravSomMåAvslås`).

**F4. Test:** at backendmeldingen vises i feilvarselet når løsningen avvises.

Hvis en regel senere flyttes tilbake til frontend, må den bare bruke skjemaets egen tilstand, aldri være strengere enn backend, og ha en kommentar som peker til backendregelen.

### Backend (aap-behandlingsflyt)

Ingen endring kreves. Behold `UgyldigForespørselException`.

Valgfritt, uavhengig av resten: sjekk at feilmeldingene for K2 og K4 er forståelige uten feltkontekst, siden de nå er det eneste saksbehandler ser. Meldingene i dag nevner søknadsdatoene, noe som er nok til å finne kravet.

## Rekkefølge

Én PR i aap-saksbehandling. Ingen avhengighet til backend.

## Test

- Frontend: test av at backendmeldingen vises i feilvarselet.
- Backend: `KravValideringTest` og løsertestene er fasit for reglene. Meldingene er nå den eneste brukerflaten, så vurder å sjekke meldingstekst også for K3 og i løsertestene.

## Risiko og avveininger

- Saksbehandler ser feil på alle krav-reglene først ved innsending, ikke mens de fyller ut. Skjemaet er fortsatt utfylt.
- Feilen vises i en global Alert som også viser sak-ID og behandlingsreferanse, ikke ved kravet. Meldingene nevner søknadsdatoene, så kravet er mulig å finne.
- Infoboksen oppdateres ikke dynamisk.

## Mulig senere utvidelse

Gjør dette bare hvis saksbehandlerne sier at de ikke finner riktig krav, eller hvis flere regler skal speiles i frontend.

- **Strukturert valideringsfeil.** `UgyldigForespørselException` er `final` i `httpklient` 3.0.x, og `code` er en lukket enum (`ApiErrorCode`). `ApiException` er `open`, men `tilApiErrorResponse()` er `final` og gir bare `message` og `code`. Det betyr at en feilkontrakt med `kode` og `kravReferanser` krever en egen klasse som arver `ApiException`, en egen gren i `StatusPagesConfigHelper` og en enum med koder per regel. Frontend kan da lenke feilen til riktig krav i `FormErrorSummary`. Responsen kan være et supersett av dagens, slik at gammel frontend fortsatt virker, og `apiFetch` sender hele bodyen videre. Kostnaden er en ny kontrakt mellom to repoer og endringer i alle kastesteder og tester.
- **Beregnede utfall i grunnlaget.** Legg `kravSomMåVurderes` i `/grunnlag/avslag-11-27`, utledet av samme logikk som `validerNyeKravVurdertEtterEndredeKrav`, etter mønsteret fra `kravSomMåAvslås`. Frontend slipper da `vurdertIBehandling`, som grunnlaget ikke har i dag.
- **Dry-run-endepunkt.** Et `POST .../valider` som kjører løserens validering uten å lagre. Gir feil før innsending uten regelduplisering.

## Ikke verifisert

- Testene i backend er lest, men ikke kjørt (sandboxen nektet Gradle skrivetilgang).
- Om meldingene for K2 og K4 er gode nok til å stå alene. Test med en saksbehandler.

## Kilder

- Frontendregler som er fjernet: `components/behandlinger/krav/kravValidering.ts` og `vurderkrav/VurderKrav.tsx` på branchen `flere-krav-11-27/fe-3-info-og-validering`.
- Backend: `KravValidering.kt:86–189`, `VurderKravLøser.kt:61–64`, `VurderAvslag11_27Løser.kt:61–72`, `StatusPagesConfigHelper.kt:48–51,142–146`.
- Feilhåndtering i frontend: `lib/utils/api.ts:3–12`, `lib/services/apiFetch.ts:61–74`, `LøsBehovOgGåTilNesteStegStatusAlert.tsx:15–32`.
- Biblioteket: `httpklient-3.0.7.jar` (`ApiException`, `ApiErrorRespons`, `ApiErrorCode`, `UgyldigForespørselException`).
