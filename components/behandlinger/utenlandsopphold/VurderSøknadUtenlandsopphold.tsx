'use client';

import { BodyShort, Button, Dialog, ExpansionCard, List, Radio, VStack } from '@navikt/ds-react';
import { EksterneLenkerIVilkårskort } from 'components/vilkaarskort/eksternelenkerivilkårskort/EksterneLenkerIVilkårskort';
import { RadioGroupWrapper } from 'components/form/radiogroupwrapper/RadioGroupWrapper';
import { TextAreaWrapper } from 'components/form/textareawrapper/TextAreaWrapper';
import { Veiledning } from 'components/veiledning/Veiledning';
import { VilkårskortMedFormOgMellomlagring } from 'components/vilkaarskort/vilkårskortmedformogmellomlagring/VilkårskortMedFormOgMellomlagring';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';
import { useLøsAvklaringsbehov } from 'hooks/saksbehandling/løsavklaringsbehov/useLøsAvklaringsbehov';
import { useMellomlagring } from 'hooks/saksbehandling/MellomlagringHook';
import { useVilkårskortVisning } from 'hooks/saksbehandling/visning/VisningHook';
import { MellomlagretVurdering, SøknadOmUtenlandsoppholdGrunnlag } from 'lib/types/types';
import { Behovstype } from 'lib/utils/form';
import { loggUmamiVarighet, useUmamiStartTidspunkt } from 'lib/utils/umami/varighet';
import { SubmitEvent, useState } from 'react';
import { useForm } from 'react-hook-form';

import { DagerGodkjentPerKalenderår } from 'components/behandlinger/utenlandsopphold/DagerGodkjentPerKalenderår';
import { EndreVedtatteUtenlandsopphold } from 'components/behandlinger/utenlandsopphold/EndreVedtatteUtenlandsopphold';
import {
  harGodkjente,
  harUnderkjente,
  mapGrunnlagTilForm,
  medStandardverdier,
  OppholdFelt,
  Periode,
  SøknadUtenlandsoppholdForm,
  tilInnsending,
  tilPeriode,
  tilPeriodeFraBackend,
  validerUtfall,
  vedtatteOppholdSortert,
} from 'components/behandlinger/utenlandsopphold/søknad-utenlandsopphold-utils';
import { LagretEndringUtenlandsopphold } from 'components/behandlinger/utenlandsopphold/LagretEndringUtenlandsopphold';
import { UtenlandsoppholdListe } from 'components/behandlinger/utenlandsopphold/UtenlandsoppholdListe';
import { VedtatteUtenlandsopphold } from 'components/behandlinger/utenlandsopphold/VedtatteUtenlandsopphold';

interface Props {
  grunnlag: SøknadOmUtenlandsoppholdGrunnlag;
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
    ? medStandardverdier(JSON.parse(initialMellomlagretVurdering.data))
    : mapGrunnlagTilForm(grunnlag);

  const form = useForm<SøknadUtenlandsoppholdForm>({ defaultValues });

  const { mellomlagretVurdering, nullstillMellomlagretVurdering, slettMellomlagring } = useMellomlagring(
    Behovstype.VURDER_SØKNAD_UTENLANDSOPPHOLD_KODE,
    initialMellomlagretVurdering,
    form
  );

  const vedtatte = vedtatteOppholdSortert(grunnlag.vedtatteGodkjente, grunnlag.vedtatteUnderkjente);
  const vedtattePerioder = vedtatte.map(({ opphold }) => tilPeriodeFraBackend(opphold));
  const vedtatteGodkjentePerioder = grunnlag.vedtatteGodkjente.map(tilPeriodeFraBackend);

  const gyldigePerioder = (felter: OppholdFelt[] = []): Periode[] =>
    felter.map(tilPeriode).filter((periode) => periode !== undefined);
  const erLagretEndring = grunnlag.begrunnelse?.utfall === 'ENDRET';
  const årsak = form.watch('årsak');
  const utfall = form.watch('utfall');
  const endre = årsak === 'ENDRE';
  const visUtfall = !grunnlag.kanEndreVedtatte || årsak === 'NYTT';
  const visGodkjente = visUtfall && harGodkjente(utfall);
  const visUnderkjente = visUtfall && harUnderkjente(utfall);
  const nyeGodkjente = visGodkjente ? gyldigePerioder(form.watch('godkjente')) : [];
  const nyeUnderkjente = visUnderkjente ? gyldigePerioder(form.watch('underkjente')) : [];

  const endringer = endre ? (form.watch('endringer') ?? []) : [];
  const valgteFom = endringer.map((endring) => endring.opprinneligFom);
  const beholdteEndringer = endringer.filter((endring) => !endring.slett);
  const godkjenteEtterEndring = [
    ...vedtatte
      .filter(({ opphold, godkjent }) => godkjent && !valgteFom.includes(opphold.fom))
      .map(({ opphold }) => tilPeriodeFraBackend(opphold)),
    ...gyldigePerioder(beholdteEndringer.filter((endring) => endring.resultat === 'GODKJENT')),
  ];
  const endredePerioder = [
    ...vedtatte
      .filter(({ opphold }) => valgteFom.includes(opphold.fom))
      .map(({ opphold }) => tilPeriodeFraBackend(opphold)),
    ...gyldigePerioder(beholdteEndringer),
  ];

  const [skjemaTilBekreftelse, setSkjemaTilBekreftelse] = useState<SøknadUtenlandsoppholdForm>();

  const knappTekst = utledKnappTekst(endringer, endre ? undefined : utfall);

  const handleSubmit = (event: SubmitEvent) => {
    form.handleSubmit((data) => setSkjemaTilBekreftelse(data))(event);
  };

  const bekreftInnsending = () => {
    const data = skjemaTilBekreftelse;
    if (!data) return;
    løsAvklaringsbehov(
      {
        behandlingVersjon,
        referanse: behandlingsreferanse,
        behov: {
          behovstype: Behovstype.VURDER_SØKNAD_UTENLANDSOPPHOLD_KODE,
          ...tilInnsending(data),
          begrunnelse: data.begrunnelse,
        },
      },
      () => {
        loggUmamiVarighet('STEG_SØKNAD_UTENLANDSOPPHOLD_VARIGHET', umamiStartTidspunkt, Date.now());
        nullstillMellomlagretVurdering();
        setSkjemaTilBekreftelse(undefined);
        visningActions.onBekreftClick();
      }
    );
  };

  const alleEndringerSlettet = endringer.length > 0 && beholdteEndringer.length === 0;

  const begrunnelse = (
    <TextAreaWrapper
      name="begrunnelse"
      control={form.control}
      label={
        utfall === 'SKAL_IKKE_VURDERES' || alleEndringerSlettet ? 'Skriv en begrunnelse' : 'Individuell begrunnelse'
      }
      description={
        utfall === 'SKAL_IKKE_VURDERES' || alleEndringerSlettet ? undefined : 'Skriv en begrunnelse til brevet'
      }
      rules={{ required: 'Du må skrive en begrunnelse' }}
      readOnly={formReadOnly}
    />
  );

  return (
    <VilkårskortMedFormOgMellomlagring
      heading="§ 11-3 tredje ledd Søknad om å beholde AAP i utlandet"
      steg="VURDER_SØKNAD_UTENLANDSOPPHOLD"
      vilkårTilhørerNavKontor={true}
      onSubmit={handleSubmit}
      knappTekst={knappTekst}
      status={løsAvklaringsbehovStatus}
      isLoading={løsAvklaringsbehovIsLoading}
      løsBehovOgGåTilNesteStegError={løsAvklaringsbehovError}
      vurderingerMeta={grunnlag.begrunnelse?.vurderingerMeta}
      mellomlagretVurdering={mellomlagretVurdering}
      onDeleteMellomlagringClick={() => slettMellomlagring(() => form.reset(mapGrunnlagTilForm(grunnlag)))}
      visningModus={visningModus}
      visningActions={visningActions}
      formReset={() =>
        form.reset(
          mellomlagretVurdering
            ? medStandardverdier(JSON.parse(mellomlagretVurdering.data))
            : mapGrunnlagTilForm(grunnlag)
        )
      }
    >
      <VStack gap="space-24">
        <EksterneLenkerIVilkårskort steg={'VURDER_SØKNAD_UTENLANDSOPPHOLD'} />

        {vedtatte.length > 0 && (
          <ExpansionCard size="small" data-color={'brand-blue'} aria-label="Tidligere opphold">
            <ExpansionCard.Header>
              <ExpansionCard.Title size="small">Tidligere opphold</ExpansionCard.Title>
            </ExpansionCard.Header>
            <ExpansionCard.Content>
              <VedtatteUtenlandsopphold rader={vedtatte} />
            </ExpansionCard.Content>
          </ExpansionCard>
        )}

        {erLagretEndring ? (
          <>
            <LagretEndringUtenlandsopphold grunnlag={grunnlag} />
            {begrunnelse}
          </>
        ) : (
          <>
            {grunnlag.kanEndreVedtatte && (
              <RadioGroupWrapper
                name="årsak"
                control={form.control}
                label="Gjelder dette et nytt opphold?"
                rules={{ required: 'Du må velge årsak' }}
                readOnly={formReadOnly}
              >
                <Radio value="NYTT">Ja, registrer nytt opphold</Radio>
                <Radio value="ENDRE">Nei, endre tidligere opphold</Radio>
              </RadioGroupWrapper>
            )}

            {endre && (
              <>
                <EndreVedtatteUtenlandsopphold form={form} vedtatte={vedtatte} readOnly={formReadOnly} />
                {endringer.length > 0 && (
                  <DagerGodkjentPerKalenderår godkjentePerioder={godkjenteEtterEndring} nyePerioder={endredePerioder} />
                )}
                {begrunnelse}
              </>
            )}

            {visUtfall && (
              <>
                <RadioGroupWrapper
                  name="utfall"
                  control={form.control}
                  label="Får brukeren AAP ved oppholdet i utlandet?"
                  description={
                    <Veiledning
                      defaultOpen={false}
                      tekst={
                        <List size={'small'}>
                          <List.Item>Har brukeren søkt om utenlandsopphold?</List.Item>
                          <List.Item>Har brukeren søkt om utenlandsoppholdet på forhånd?</List.Item>
                          <List.Item>
                            Er perioden brukeren søker om innenfor perioden på fire uker per kalenderår (28 dager)?
                          </List.Item>
                          <List.Item>Er oppholdet forenlig med gjennomføringen av den fastsatte aktiviteten?</List.Item>
                          <List.Item>Hindrer oppholdet Arbeids- og velferdsetatens oppfølging og kontroll?</List.Item>
                        </List>
                      }
                    />
                  }
                  rules={{ validate: (_, verdier) => validerUtfall(verdier) }}
                  readOnly={formReadOnly}
                >
                  <Radio value="GODKJENT">Ja, for hele perioden</Radio>
                  <Radio value="DELVIS_GODKJENT">Ja, for deler av perioden</Radio>
                  <Radio value="UNDERKJENT">Nei</Radio>
                  <Radio value="SKAL_IKKE_VURDERES">Skal ikke vurderes (brukeren får ikke brev)</Radio>
                </RadioGroupWrapper>

                {visGodkjente && (
                  <UtenlandsoppholdListe
                    form={form}
                    liste="godkjente"
                    vedtattePerioder={vedtatteGodkjentePerioder}
                    readOnly={formReadOnly}
                  />
                )}
                {utfall && (
                  <DagerGodkjentPerKalenderår
                    godkjentePerioder={[...vedtatteGodkjentePerioder, ...nyeGodkjente]}
                    nyePerioder={[...nyeGodkjente, ...nyeUnderkjente]}
                  />
                )}
                {visUnderkjente && (
                  <UtenlandsoppholdListe
                    form={form}
                    liste="underkjente"
                    vedtattePerioder={vedtattePerioder}
                    readOnly={formReadOnly}
                  />
                )}

                {begrunnelse}
              </>
            )}
          </>
        )}

        <Dialog
          open={skjemaTilBekreftelse !== undefined}
          onOpenChange={(open) => {
            if (!open) setSkjemaTilBekreftelse(undefined);
          }}
        >
          <Dialog.Popup closeOnOutsideClick={false}>
            <Dialog.Header>
              <Dialog.Title>{knappTekst}</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <BodyShort>{utledDialogtekst(knappTekst, endringer, endre ? undefined : utfall)}</BodyShort>
            </Dialog.Body>
            <Dialog.Footer>
              <Button type="button" variant="secondary" onClick={() => setSkjemaTilBekreftelse(undefined)}>
                Avbryt
              </Button>
              <Button type="button" onClick={bekreftInnsending} loading={løsAvklaringsbehovIsLoading}>
                {knappTekst}
              </Button>
            </Dialog.Footer>
          </Dialog.Popup>
        </Dialog>
      </VStack>
    </VilkårskortMedFormOgMellomlagring>
  );
};

const utledKnappTekst = (
  endringer: SøknadUtenlandsoppholdForm['endringer'],
  utfall: SøknadUtenlandsoppholdForm['utfall']
): string => {
  const harUnderkjent = endringer.some((endring) => endring.resultat === 'UNDERKJENT' && !endring.slett);
  const harGodkjent = endringer.some((endring) => endring.resultat === 'GODKJENT' && !endring.slett);
  const harDelvisGodkjent = harGodkjent && harUnderkjent;

  if (utfall === 'DELVIS_GODKJENT' || harDelvisGodkjent) {
    return 'Send vedtak om delvis innvilgelse';
  } else if (utfall === 'GODKJENT' || harGodkjent) {
    return 'Send vedtak om innvilgelse';
  } else if (utfall === 'UNDERKJENT' || harUnderkjent) {
    return 'Send vedtak om avslag';
  }

  return 'Lagre og avslutt';
};

const utledDialogtekst = (
  knappTekst: string,
  endringer: SøknadUtenlandsoppholdForm['endringer'],
  utfall: SøknadUtenlandsoppholdForm['utfall']
): string => {
  const trykker = `Når du trykker «${knappTekst}»`;

  const harUnderkjent = endringer.some((endring) => endring.resultat === 'UNDERKJENT' && !endring.slett);
  const harGodkjent = endringer.some((endring) => endring.resultat === 'GODKJENT' && !endring.slett);
  const harDelvisGodkjent = harGodkjent && harUnderkjent;

  if (utfall === 'DELVIS_GODKJENT' || harDelvisGodkjent) {
    return `${trykker} sendes brevet om delvis innvilgelse direkte til bruker med teksten fra den individuelle begrunnelsen.`;
  } else if (utfall === 'UNDERKJENT' || harUnderkjent) {
    return `${trykker} sendes avslagsbrevet direkte til bruker med teksten fra den individuelle begrunnelsen.`;
  } else if (utfall === 'GODKJENT' || harGodkjent) {
    return `${trykker} sendes innvilgelsesbrevet direkte til bruker med teksten fra den individuelle begrunnelsen.`;
  }

  return `${trykker} avsluttes behandlingen uten at det sendes brev til bruker.`;
};
