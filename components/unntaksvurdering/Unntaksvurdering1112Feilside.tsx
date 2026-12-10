import { BodyShort, Box, Heading, Link, VStack } from '@navikt/ds-react';
import { ErrorResponseBody, ApiException } from 'lib/utils/api';
import { isLocal } from 'lib/utils/environment';
import { Unntaksvurdering1112DevTools } from 'components/unntaksvurdering/Unntaksvurdering1112DevTools';

interface Props {
  arenasaksnummer: string;
  feil: ErrorResponseBody<ApiException>;
}

const feiltekst = (status: number, arenasaksnummer: string): { tittel: string; beskrivelse: string } => {
  switch (status) {
    case 400:
      return {
        tittel: `'${arenasaksnummer}' er ikke et gyldig arenasaksnummer`,
        beskrivelse: 'Arenasaksnummer har formatet år-løpenummer, for eksempel 2024-101.',
      };
    case 403:
      return {
        tittel: 'Du har ikke tilgang til saken',
        beskrivelse: 'Du mangler tilgang til personen saken gjelder.',
      };
    case 404:
      return {
        tittel: `Fant ingen unntaksvurdering for arenasak '${arenasaksnummer}'`,
        beskrivelse: 'Saken finnes ikke, eller den har ingen behandlinger for unntak etter § 11-12.',
      };
    default:
      return {
        tittel: 'Noe gikk galt ved henting av saken',
        beskrivelse: 'Prøv å laste siden på nytt. Hvis feilen vedvarer, meld den i Porten med skjermbilde av siden.',
      };
  }
};

export const Unntaksvurdering1112Feilside = ({ arenasaksnummer, feil }: Props) => {
  const { tittel, beskrivelse } = feiltekst(feil.status, arenasaksnummer);

  return (
    <Box maxWidth="768px" marginInline="auto" padding="space-16" marginBlock="space-32">
      <VStack gap="space-16">
        <Heading level="1" size="large">
          {tittel}
        </Heading>
        <BodyShort textColor="subtle">{beskrivelse}</BodyShort>
        {feil.status >= 500 && (
          <BodyShort size="small" textColor="subtle">
            Feilkode {feil.status}
            {feil.apiException.code ? ` (${feil.apiException.code})` : ''}: {feil.apiException.message}
          </BodyShort>
        )}
        <Link href="/">Gå tilbake til oppgavelisten</Link>
        {isLocal() && feil.status === 404 && <Unntaksvurdering1112DevTools arenasaksnummer={arenasaksnummer} />}
      </VStack>
    </Box>
  );
};
