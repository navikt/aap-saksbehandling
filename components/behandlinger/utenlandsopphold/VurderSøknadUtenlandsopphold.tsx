'use client';

import { ExternalLinkIcon } from '@navikt/aksel-icons';
import { HStack, Link, Radio, VStack } from '@navikt/ds-react';
import { RadioGroupWrapper } from 'components/form/radiogroupwrapper/RadioGroupWrapper';
import { TextAreaWrapper } from 'components/form/textareawrapper/TextAreaWrapper';
import { VilkårskortMedFormOgMellomlagring } from 'components/vilkaarskort/vilkårskortmedformogmellomlagring/VilkårskortMedFormOgMellomlagring';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';
import { useLøsAvklaringsbehov } from 'hooks/saksbehandling/løsavklaringsbehov/useLøsAvklaringsbehov';
import { useMellomlagring } from 'hooks/saksbehandling/MellomlagringHook';
import { useVilkårskortVisning } from 'hooks/saksbehandling/visning/VisningHook';
import { MellomlagretVurdering, SøknadUtenlandsoppholdGrunnlag } from 'lib/types/types';
import { Behovstype } from 'lib/utils/form';
import { loggUmamiVarighet, useUmamiStartTidspunkt } from 'lib/utils/umami/varighet';
import { SubmitEvent } from 'react';
import { useForm } from 'react-hook-form';

import { DagerGodkjentPerKalenderår } from 'components/behandlinger/utenlandsopphold/DagerGodkjentPerKalenderår';
import {
  aktiveOpphold,
  harGodkjente,
  harUnderkjente,
  mapFeltTilDto,
  mapGrunnlagTilForm,
  Periode,
  SøknadUtenlandsoppholdForm,
  tilPeriode,
  tilPeriodeFraBackend,
  validerUtfall,
} from 'components/behandlinger/utenlandsopphold/søknad-utenlandsopphold-utils';
import { UtenlandsoppholdListe } from 'components/behandlinger/utenlandsopphold/UtenlandsoppholdListe';
import { VedtatteUtenlandsopphold } from 'components/behandlinger/utenlandsopphold/VedtatteUtenlandsopphold';

const RUNDSKRIV_11_3_URL = 'https://lovdata.no/nav/rundskriv/r11-00#ref/lov/1997-02-28-19/%C2%A711-3';
const NAVET_11_3_URL =
  'https://navno.sharepoint.com/sites/fag-og-ytelser-arbeid-arbeidsavklaringspenger/SitePages/%C2%A7-11-3-Oppholdskrav.aspx';

interface Props {
  grunnlag: SøknadUtenlandsoppholdGrunnlag;
  initialMellomlagretVurdering?: MellomlagretVurdering;
  behandlingVersjon: number;
  readOnly: boolean;
}

export const VurderSøknadUtenlandsopphold = ({
  grunnlag,
  initialMellomlagretVurdering,
  behandlingVersjon,
  readOnly,
}: Props) => {
  const { behandlingsreferanse } = useParamsMedType();
  const { løsAvklaringsbehov, løsAvklaringsbehovIsLoading, løsAvklaringsbehovStatus, løsAvklaringsbehovError } =
    useLøsAvklaringsbehov('VURDER_SØKNAD_UTENLANDSOPPHOLD');
  const { visningActions, visningModus, formReadOnly } = useVilkårskortVisning(
    readOnly,
    'VURDER_SØKNAD_UTENLANDSOPPHOLD',
    initialMellomlagretVurdering
  );
  const umamiStartTidspunkt = useUmamiStartTidspunkt(visningModus);

  const defaultValues: SøknadUtenlandsoppholdForm = initialMellomlagretVurdering
    ? JSON.parse(initialMellomlagretVurdering.data)
    : mapGrunnlagTilForm(grunnlag);

  const form = useForm<SøknadUtenlandsoppholdForm>({ defaultValues });

  const { mellomlagretVurdering, nullstillMellomlagretVurdering, slettMellomlagring } = useMellomlagring(
    Behovstype.VURDER_SØKNAD_UTENLANDSOPPHOLD_KODE,
    initialMellomlagretVurdering,
    form
  );

  const vedtatteGodkjente = grunnlag.vedtatteGodkjente.map(tilPeriodeFraBackend);
  const vedtattePerioder = [...vedtatteGodkjente, ...grunnlag.vedtatteUnderkjente.map(tilPeriodeFraBackend)];

  const gyldigePerioder = (felter: SøknadUtenlandsoppholdForm['godkjente'] = []): Periode[] =>
    felter.map(tilPeriode).filter((periode) => periode !== undefined);
  const utfall = form.watch('utfall');
  const nyeGodkjente = harGodkjente(utfall) ? gyldigePerioder(form.watch('godkjente')) : [];
  const nyeUnderkjente = harUnderkjente(utfall) ? gyldigePerioder(form.watch('underkjente')) : [];

  const handleSubmit = (event: SubmitEvent) => {
    form.handleSubmit((data) => {
      const { godkjente, underkjente } = aktiveOpphold(data);
      løsAvklaringsbehov(
        {
          behandlingVersjon,
          referanse: behandlingsreferanse,
          behov: {
            behovstype: Behovstype.VURDER_SØKNAD_UTENLANDSOPPHOLD_KODE,
            utfall: data.utfall!,
            nyeGodkjente: godkjente.map(mapFeltTilDto),
            nyeUnderkjente: underkjente.map(mapFeltTilDto),
            begrunnelse: data.begrunnelse,
          },
        },
        () => {
          loggUmamiVarighet('STEG_SØKNAD_UTENLANDSOPPHOLD_VARIGHET', umamiStartTidspunkt, Date.now());
          nullstillMellomlagretVurdering();
          visningActions.onBekreftClick();
        }
      );
    })(event);
  };

  return (
    <VilkårskortMedFormOgMellomlagring
      heading="Søknad om å beholde AAP i utlandet"
      steg="VURDER_SØKNAD_UTENLANDSOPPHOLD"
      vilkårTilhørerNavKontor={true}
      onSubmit={handleSubmit}
      status={løsAvklaringsbehovStatus}
      isLoading={løsAvklaringsbehovIsLoading}
      løsBehovOgGåTilNesteStegError={løsAvklaringsbehovError}
      vurderingerMeta={grunnlag.begrunnelse?.vurderingerMeta}
      mellomlagretVurdering={mellomlagretVurdering}
      onDeleteMellomlagringClick={() => slettMellomlagring(() => form.reset(mapGrunnlagTilForm(grunnlag)))}
      visningModus={visningModus}
      visningActions={visningActions}
      formReset={() =>
        form.reset(mellomlagretVurdering ? JSON.parse(mellomlagretVurdering.data) : mapGrunnlagTilForm(grunnlag))
      }
    >
      <VStack gap="space-24">
        <HStack gap="space-24">
          <Link href={RUNDSKRIV_11_3_URL} target="_blank" rel="noopener noreferrer">
            Rundskriv § 11-3 (lovdata.no) <ExternalLinkIcon aria-hidden />
          </Link>
          <Link href={NAVET_11_3_URL} target="_blank" rel="noopener noreferrer">
            § 11-3 Oppholdskrav (Navet) <ExternalLinkIcon aria-hidden />
          </Link>
        </HStack>

        <VedtatteUtenlandsopphold godkjente={grunnlag.vedtatteGodkjente} underkjente={grunnlag.vedtatteUnderkjente} />

        <RadioGroupWrapper
          name="utfall"
          control={form.control}
          label="Er oppholdet godkjent?"
          description="Oppholdet må ikke overskride 4 uker (28 dager) per kalenderår og ikke være til hinder for avtalt aktivitet."
          rules={{ validate: (_, verdier) => validerUtfall(verdier) }}
          readOnly={formReadOnly}
        >
          <Radio value="GODKJENT">Ja, godkjent</Radio>
          <Radio value="UNDERKJENT">Nei, ikke godkjent</Radio>
          <Radio value="DELVIS_GODKJENT">Delvis godkjent</Radio>
        </RadioGroupWrapper>

        {harGodkjente(utfall) && (
          <UtenlandsoppholdListe
            form={form}
            liste="godkjente"
            vedtattePerioder={vedtattePerioder}
            readOnly={formReadOnly}
          />
        )}
        {harUnderkjente(utfall) && (
          <UtenlandsoppholdListe
            form={form}
            liste="underkjente"
            vedtattePerioder={vedtattePerioder}
            readOnly={formReadOnly}
          />
        )}

        {utfall && (
          <DagerGodkjentPerKalenderår
            godkjentePerioder={[...vedtatteGodkjente, ...nyeGodkjente]}
            nyePerioder={[...nyeGodkjente, ...nyeUnderkjente]}
          />
        )}

        <TextAreaWrapper
          name="begrunnelse"
          control={form.control}
          label="Individuell begrunnelse"
          description="Skriv en begrunnelse til brevet"
          rules={{ required: 'Du må skrive en begrunnelse' }}
          readOnly={formReadOnly}
        />
      </VStack>
    </VilkårskortMedFormOgMellomlagring>
  );
};
