'use client';

import { BodyLong, BodyShort, Box, Label, List, VStack } from '@navikt/ds-react';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';
import {
  ForeløpigBehandlingsutfall,
  Dokumentkilde,
  MellomlagretVurdering,
  SykdomBrevVurdering,
  SykdomsvurderingBrevGrunnlag,
  TypeBehandling,
} from 'lib/types/types';
import { Behovstype } from 'lib/utils/form';
import { loggUmamiVarighet, useUmamiStartTidspunkt } from 'lib/utils/umami/varighet';
import { SubmitEventHandler } from 'react';
import { Controller } from 'react-hook-form';
import { useConfigForm } from 'components/form/FormHook';
import { FormField, ValuePair } from 'components/form/FormField';
import { TidligereVurderinger } from 'components/tidligerevurderinger/TidligereVurderinger';
import { Veiledning } from 'components/veiledning/Veiledning';
import { useMellomlagring } from 'hooks/saksbehandling/MellomlagringHook';
import { useVilkårskortVisning } from 'hooks/saksbehandling/visning/VisningHook';
import { VilkårskortMedFormOgMellomlagring } from 'components/vilkaarskort/vilkårskortmedformogmellomlagring/VilkårskortMedFormOgMellomlagring';
import { ForeløpigBehandlingsutfallOppsummering } from 'components/behandlingsutfall/ForeløpigBehandlingsutfallOppsummering';
import { EksterneLenkerIVilkårskort } from 'components/vilkaarskort/eksternelenkerivilkårskort/EksterneLenkerIVilkårskort';
import { useLøsAvklaringsbehov } from 'hooks/saksbehandling/løsavklaringsbehov/useLøsAvklaringsbehov';
import { Dokumentreferanser } from './dokumentreferanser/Dokumentreferanser';
import { formaterDatoForFrontend } from 'lib/utils/date';

interface Props {
  foreløpigBehandlingsutfall: ForeløpigBehandlingsutfall;
  behandlingVersjon: number;
  grunnlag?: SykdomsvurderingBrevGrunnlag;
  typeBehandling: TypeBehandling;
  readOnly: boolean;
  initialMellomlagretVurdering?: MellomlagretVurdering;
}

interface VurderingBrevFormFields {
  vurdering: string;
  kilder: Dokumentkilde[];
}

type DraftFormFields = Partial<VurderingBrevFormFields>;

export const SykdomsvurderingBrev = ({
  foreløpigBehandlingsutfall,
  behandlingVersjon,
  grunnlag,
  typeBehandling,
  readOnly,
  initialMellomlagretVurdering,
}: Props) => {
  const { behandlingsreferanse } = useParamsMedType();

  const { løsAvklaringsbehov, løsAvklaringsbehovIsLoading, løsAvklaringsbehovStatus, løsAvklaringsbehovError } =
    useLøsAvklaringsbehov('SYKDOMSVURDERING_BREV');

  const { visningActions, formReadOnly, visningModus } = useVilkårskortVisning(
    readOnly || grunnlag?.kanSaksbehandle === false,
    'SYKDOMSVURDERING_BREV',
    initialMellomlagretVurdering
  );
  const umamiStartTidspunkt = useUmamiStartTidspunkt(visningModus);

  const defaultValues: DraftFormFields = {
    ...mapVurderingToDraftFormFields(grunnlag?.vurdering),
    ...(initialMellomlagretVurdering ? JSON.parse(initialMellomlagretVurdering.data) : {}),
  };

  const { formFields, form } = useConfigForm<VurderingBrevFormFields>(
    {
      vurdering: {
        type: 'textarea',
        label: 'Derfor får du AAP / Derfor får du ikke AAP',
        defaultValue: defaultValues?.vurdering,
        rules: { required: 'Du må skrive en individuell begrunnelse' },
      },
      kilder: {
        type: 'fieldArray',
        defaultValue: defaultValues.kilder,
      },
    },
    { shouldUnregister: true, readOnly: formReadOnly }
  );

  const { mellomlagretVurdering, nullstillMellomlagretVurdering, slettMellomlagring } = useMellomlagring(
    Behovstype.SYKDOMSVURDERING_BREV_KODE,
    initialMellomlagretVurdering,
    form
  );
  const handleSubmit: SubmitEventHandler = (event) => {
    form.handleSubmit((data) => {
      løsAvklaringsbehov(
        {
          behandlingVersjon: behandlingVersjon,
          referanse: behandlingsreferanse,
          behov: {
            behovstype: Behovstype.SYKDOMSVURDERING_BREV_KODE,
            vurdering: data.vurdering,
            kilder: data.kilder,
          },
        },
        () => {
          form.reset(data);
          loggUmamiVarighet('STEG_SYKDOMSVURDERING_BREV_VARIGHET', umamiStartTidspunkt, Date.now());
          visningActions.onBekreftClick();
          nullstillMellomlagretVurdering();
        }
      );
    })(event);
  };

  const historiskeVurderinger = grunnlag?.historiskeVurderinger;
  const skalViseTidligereVurderinger =
    typeBehandling === 'Revurdering' && historiskeVurderinger && historiskeVurderinger.length > 0;

  return (
    <VilkårskortMedFormOgMellomlagring
      heading={'Foreløpig resultat og individuell begrunnelse'}
      steg="SYKDOMSVURDERING_BREV"
      vilkårTilhørerNavKontor={true}
      defaultOpen={true}
      onSubmit={handleSubmit}
      status={løsAvklaringsbehovStatus}
      isLoading={løsAvklaringsbehovIsLoading}
      løsBehovOgGåTilNesteStegError={løsAvklaringsbehovError}
      vurderingerMeta={grunnlag?.vurdering?.vurderingerMeta}
      mellomlagretVurdering={mellomlagretVurdering}
      onDeleteMellomlagringClick={() => {
        slettMellomlagring(() => {
          form.reset(grunnlag?.vurdering ? mapVurderingToDraftFormFields(grunnlag.vurdering) : emptyDraftFormFields());
        });
      }}
      visningModus={visningModus}
      visningActions={visningActions}
      knappTekst={'Bekreft'}
      formReset={() => {
        form.reset(
          mellomlagretVurdering
            ? {
                ...mapVurderingToDraftFormFields(grunnlag?.vurdering),
                ...JSON.parse(mellomlagretVurdering.data),
              }
            : undefined
        );
      }}
    >
      <VStack gap={'space-16'}>
        <>
          <EksterneLenkerIVilkårskort steg={'SYKDOMSVURDERING_BREV'} />
          <BodyShort size={'small'}>
            Tabellen viser hvilke perioder brukeren har blitt vurdert til å oppfylle vilkår for ulike rettighetstyper.
            Resultatet kan endre seg videre i behandlingen.
          </BodyShort>
          <ForeløpigBehandlingsutfallOppsummering foreløpigBehandlingsutfall={foreløpigBehandlingsutfall} />
          <Label size={'small'}>Skriv en individuell begrunnelse</Label>
        </>
        {skalViseTidligereVurderinger && (
          <TidligereVurderinger
            data={historiskeVurderinger}
            buildFelter={byggFelter}
            getErGjeldende={() => true}
            getVurdertAvIdent={(v) => v.vurderingerMeta?.vurdertAv?.ident ?? ''}
            getVurdertDato={(v) => v.vurderingerMeta?.vurdertAv?.dato ?? ''}
            getFomDato={(v) => v.vurderingerMeta?.vurdertAv?.dato}
          />
        )}

        <Veiledning
          header={'Hva skal være med i teksten?'}
          tekst={
            <Box>
              <BodyLong size={'small'}>Melding om innvilgelse skal innholde en beskrivelse av</BodyLong>
              <Box marginBlock="space-16" asChild>
                <List size={'small'}>
                  <List.Item>hvilke opplysninger som er lagt til grunn, eksempelvis fra lege</List.Item>
                  <List.Item>hvilke hovedhensyn som har vært avgjørende for utfallet</List.Item>
                </List>
              </Box>
              <BodyLong size={'small'}>Melding om avslag skal i tillegg inneholde</BodyLong>
              <Box marginBlock="space-16" asChild>
                <List size={'small'}>
                  <List.Item>opplysninger om vilkåret eller vilkårene som er avslått</List.Item>
                  <List.Item>begrunnelse for vilkåret eller vilkårene som er avslått</List.Item>
                  <List.Item>
                    informasjon om hvilke av sakens opplysninger som har vært avgjørende for at vilkår/ vilkårene er
                    ansett for ikke å være oppfylt
                  </List.Item>
                </List>
              </Box>
            </Box>
          }
          defaultOpen={false}
        />

        <FormField form={form} formField={formFields.vurdering} />
        <Controller
          name="kilder"
          control={form.control}
          render={({ field }) => (
            <Dokumentreferanser kilder={field.value} onChange={field.onChange} readOnly={formReadOnly} />
          )}
        />
      </VStack>
    </VilkårskortMedFormOgMellomlagring>
  );
};

function mapVurderingToDraftFormFields(vurdering?: SykdomBrevVurdering): DraftFormFields {
  return {
    vurdering: vurdering?.vurdering || undefined,
    kilder: vurdering?.kilder ?? [],
  };
}

function emptyDraftFormFields(): DraftFormFields {
  return {
    vurdering: '',
    kilder: [],
  };
}

function byggFelter(vurdering: SykdomBrevVurdering): ValuePair[] {
  return [
    {
      label: 'Vurdering',
      value: vurdering?.vurdering || 'Ikke relevant for behandling',
    },
    ...vurdering.kilder.map((kilde, index) => ({
      label: `Dokumentkilde ${index + 1}`,
      value: `${kilde.dokumentnavn} (${formaterDatoForFrontend(kilde.journalføringsdato)})`,
    })),
  ];
}
