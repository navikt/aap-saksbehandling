import { Box } from '@navikt/ds-react';
import { Behandlinger1112Oversikt } from 'components/unntaksvurdering/Behandlinger1112Oversikt';
import { UnntaksvurderingBanner } from 'components/unntaksvurdering/UnntaksvurderingBanner';
import { Unntaksvurdering1112Feilside } from 'components/unntaksvurdering/Unntaksvurdering1112Feilside';
import { hentBehandlinger1112 } from 'lib/services/unntaksvurderingservice/unntaksvurderingservice';
import { isError } from 'lib/utils/api';

const Page = async (props: { params: Promise<{ arenasaksnummer: string }> }) => {
  const { arenasaksnummer } = await props.params;

  const res = await hentBehandlinger1112(arenasaksnummer);
  if (isError(res)) {
    return <Unntaksvurdering1112Feilside arenasaksnummer={arenasaksnummer} feil={res} />;
  }

  return (
    <>
      <UnntaksvurderingBanner person={res.data.person} />
      <Box maxWidth="1680px" marginInline="auto" paddingBlock="space-32" paddingInline="space-32">
        <Behandlinger1112Oversikt arenasaksnummer={res.data.arenasaksnummer} behandlinger={res.data.behandlinger} />
      </Box>
    </>
  );
};

export default Page;
