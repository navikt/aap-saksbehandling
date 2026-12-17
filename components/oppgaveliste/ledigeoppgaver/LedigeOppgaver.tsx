'use client';

import { BodyShort, Box, Button, HStack, Label, Switch, VStack } from '@navikt/ds-react';
import { useInnloggetBruker } from 'hooks/BrukerHook';
import { useBackendSortering } from 'hooks/oppgave/BackendSorteringHook';
import { useLedigeOppgaver } from 'hooks/oppgave/OppgaveHook';
import { useLagreAktivUtvidetFilter } from 'hooks/oppgave/aktivUtvidetFilterHook';
import { useLagreAktiveEnheter } from 'hooks/oppgave/aktiveEnheterHook';
import { AktivKø, useLagreAktivKø } from 'hooks/oppgave/aktivkøHook';
import { hentKøerForEnheterClient } from 'lib/oppgaveClientApi';
import { Behandlingstyper, Enhet, ReturStatuser, SortBy } from 'lib/types/oppgaveTypes';
import { isError, isSuccess } from 'lib/utils/api';
import { oppgaveAvklaringsbehov } from 'lib/utils/avklaringsbehov';
import { OppgaveStatuser, oppgaveBehandlingstyper } from 'lib/utils/behandlingstyper';
import { formaterDatoForBackend } from 'lib/utils/date';
import { queryParamsArray, tilpassMaksdatoSortering } from 'lib/utils/request';
import { erNySakEtterOpphørKø } from 'lib/utils/nysaketteropphør';
import { alleVurderingsbehovOptions } from 'lib/utils/vurderingsbehovOptions';
import { useEffect, useState } from 'react';
import useSWR from 'swr';

import { Alert } from 'components/alert/Alert';
import { ValuePair } from 'components/form/FormField';
import { useConfigForm } from 'components/form/FormHook';
import { EnheterSelect } from 'components/oppgaveliste/enheterselect/EnheterSelect';
import { LedigeOppgaverFiltrering } from 'components/oppgaveliste/filtrering/ledigeoppgaverfiltrering/LedigeOppgaverFiltrering';
import { KøSelect } from 'components/oppgaveliste/køselect/KøSelect';
import styles from 'components/oppgaveliste/ledigeoppgaver/LedigeOppgaver.module.css';
import { LedigeOppgaverTabell } from 'components/oppgaveliste/ledigeoppgaver/ledigeoppgavertabell/LedigeOppgaverTabell';
import { FormFieldsFilter } from 'components/oppgaveliste/mineoppgaver/MineOppgaver';
import { TabellSkeleton } from 'components/oppgaveliste/tabellskeleton/TabellSkeleton';

interface Props {
  enheter: Enhet[];
}

export const LedigeOppgaver = ({ enheter }: Props) => {
  const { sort, setSort } = useBackendSortering<SortBy>('ledige-oppgaver-backendsort');
  const { hentLagretAktivKø, lagreAktivKø } = useLagreAktivKø();
  const { hentAktivUtvidetFilter, lagreAktivUtvidetFilter } = useLagreAktivUtvidetFilter();
  const { hentLagredeAktiveEnheter, lagreAktiveEnheter } = useLagreAktiveEnheter();

  const bruker = useInnloggetBruker();
  const [aktivKø, setAktivKø] = useState<AktivKø | undefined>(undefined);

  const [veilederFilter, setVeilederFilter] = useState<string>('');
  const lagretUtvidetFilter = hentAktivUtvidetFilter();

  const [hasteoppgaverØverst, setHasteOppgaverØverst] = useState<boolean>(true);

  function førsteEnhetTilComboOption(enheter: Enhet[]): ValuePair[] | null {
    const førsteEnhet = enheter.find((e) => e);
    if (førsteEnhet) {
      return [{ value: førsteEnhet.enhetNr, label: førsteEnhet.navn }];
    }
    return null;
  }

  const [aktiveEnheter, setAktiveEnheter] = useState<ValuePair[]>(
    hentLagredeAktiveEnheter() ?? førsteEnhetTilComboOption(enheter) ?? []
  );
  const aktiveEnhetsnumre = aktiveEnheter.map((enhet) => enhet.value);
  const oppdaterEnheter = (enheter: ValuePair[]) => {
    setAktiveEnheter(enheter);
    lagreAktiveEnheter(enheter);
  };

  const { form, formFields } = useConfigForm<FormFieldsFilter>(
    {
      behandlingstyper: {
        type: 'checkbox',
        label: 'Behandlingstype',
        options: oppgaveBehandlingstyper,
        defaultValue: lagretUtvidetFilter?.behandlingstyper ?? [],
      },
      behandlingOpprettetFom: {
        type: 'date',
        label: 'Opprettet fra',
        toDate: new Date(),
        defaultValue: lagretUtvidetFilter?.behandlingOpprettetFom,
      },
      behandlingOpprettetTom: {
        type: 'date',
        label: 'Opprettet til',
        defaultValue: lagretUtvidetFilter?.behandlingOpprettetTom,
      },
      tilbakekrevingBeløpFom: {
        type: 'text',
        label: 'Beløp fra',
        rules: { pattern: { value: /^\d*$/, message: 'Kun tall' } },
        defaultValue: lagretUtvidetFilter?.tilbakekrevingBeløpFom ?? undefined,
      },
      tilbakekrevingBeløpTom: {
        type: 'text',
        label: 'Beløp til',
        rules: { pattern: { value: /^\d*$/, message: 'Kun tall' } },
        defaultValue: lagretUtvidetFilter?.tilbakekrevingBeløpTom ?? undefined,
      },
      årsaker: {
        type: 'combobox_multiple',
        label: 'Vurderingsbehov',
        options: alleVurderingsbehovOptions,
        defaultValue: lagretUtvidetFilter?.årsaker ?? [],
      },
      avklaringsbehov: {
        type: 'combobox_multiple',
        label: 'Oppgave',
        options: oppgaveAvklaringsbehov,
        defaultValue: lagretUtvidetFilter?.avklaringsbehov ?? [],
      },
      statuser: {
        type: 'checkbox',
        label: 'Markering',
        options: OppgaveStatuser,
        defaultValue: lagretUtvidetFilter?.statuser ?? [],
      },
      saksbehandlere: {
        type: 'fieldArray',
      },
    },
    { mode: 'onChange' }
  );

  const behandlingOpprettetTom = form.watch('behandlingOpprettetTom');
  const behandlingOpprettetFom = form.watch('behandlingOpprettetFom');
  const andreStatusTyper = ['VENT', 'ER_HASTESAK', 'VENTEFRIST_UTLØPT', 'KLAR_TIL_BEHANDLING'];

  const utvidetFilter = {
    behandlingstyper: (form.watch('behandlingstyper') || []) as Behandlingstyper,
    tom: behandlingOpprettetTom ? formaterDatoForBackend(behandlingOpprettetTom) : undefined,
    fom: behandlingOpprettetFom ? formaterDatoForBackend(behandlingOpprettetFom) : undefined,
    returStatuser: ((form.watch('statuser') || []) as ReturStatuser).filter(
      (status) => !andreStatusTyper.includes(status.valueOf())
    ),
    påVent: form.watch('statuser')?.includes('VENT'),
    årsaker: form.watch('årsaker') || [],
    avklaringsbehovKoder: form.watch('avklaringsbehov') || [],
    markertHaster: form.watch('statuser')?.includes('ER_HASTESAK'),
    ventefristUtløpt: form.watch('statuser')?.includes('VENTEFRIST_UTLØPT'),
    saksbehandlere: [],
    beløpMerEnn: form.watch('tilbakekrevingBeløpFom') ? Number(form.watch('tilbakekrevingBeløpFom')) : undefined,
    beløpMindreEnn: form.watch('tilbakekrevingBeløpTom') ? Number(form.watch('tilbakekrevingBeløpTom')) : undefined,
    klarTilBehandling: form.watch('statuser')?.includes('KLAR_TIL_BEHANDLING'),
  };

  const { data: køer } = useSWR(`api/filter?${queryParamsArray('enheter', aktiveEnhetsnumre)}`, () =>
    hentKøerForEnheterClient(aktiveEnhetsnumre)
  );
  const oppgaveKøer = isSuccess(køer) ? køer.data : undefined;
  const valgtKø = oppgaveKøer?.find((e) => e.id === aktivKø?.id);
  const erValgtKøNySakEtterOpphør = erNySakEtterOpphørKø(valgtKø);
  const maksdatoTilpassetSort = tilpassMaksdatoSortering(sort, erValgtKøNySakEtterOpphør);
  const settMaksdatoTilpassetSort = (sortBy: SortBy) =>
    setSort(sort && sortBy === maksdatoTilpassetSort?.orderBy ? sort.orderBy : sortBy);

  const {
    antallOppgaver,
    oppgaver,
    size,
    setSize,
    isLoading,
    isValidating,
    kanLasteInnFlereOppgaver,
    mutate,
    behandlingstyperFilterFraBackend,
  } = useLedigeOppgaver(
    aktiveEnhetsnumre,
    veilederFilter === 'veileder',
    aktivKø?.id ?? 0,
    hasteoppgaverØverst,
    utvidetFilter,
    maksdatoTilpassetSort
  );

  useEffect(() => {
    const fieldValues = form.watch((values) => {
      lagreAktivUtvidetFilter(values as FormFieldsFilter);
    });
    return () => fieldValues.unsubscribe();
  }, [form, lagreAktivUtvidetFilter]);

  useEffect(() => {
    mutate();
  }, [mutate]);

  const oppdaterKø = (kø: AktivKø) => {
    setAktivKø(kø);
    lagreAktivKø(kø.id, kø.type);
  };

  useEffect(() => {
    if (isError(køer) || !køer?.data?.length) {
      return;
    }
    const lagretKø = hentLagretAktivKø();
    const gyldigeKøer = køer.data.map((kø) => kø.id);

    if (lagretKø && gyldigeKøer.includes(lagretKø.id)) {
      oppdaterKø(lagretKø);
    } else {
      const førsteKø = køer.data[0];
      oppdaterKø({ id: førsteKø.id, type: førsteKø.type, timestamp: new Date().getTime(), user: bruker.NAVident });
    }
  }, [køer]);

  if (isError(køer)) {
    return <Alert variant="error">{køer.apiException.message}</Alert>;
  }

  if (!aktivKø) {
    return <TabellSkeleton />;
  }

  return (
    <VStack gap={'space-20'}>
      <Box borderColor="neutral-subtle" background={'default'} borderWidth="1" borderRadius={'12'}>
        <VStack>
          <HStack
            justify={'space-between'}
            align={'end'}
            paddingInline={'space-16'}
            paddingBlock={'space-8'}
            style={{ borderBottom: '1px solid #071A3636' }}
          >
            <HStack gap={'space-16'} align={'end'}>
              <EnheterSelect
                enheter={enheter}
                aktiveEnheter={aktiveEnheter}
                setAktiveEnheter={oppdaterEnheter}
                className={styles.velgenhet}
              />
              <KøSelect
                label={'Velg kø'}
                køer={oppgaveKøer || []}
                aktivKø={aktivKø}
                oppdaterKø={oppdaterKø}
                form={form}
              />
              <Switch
                value="veileder"
                checked={veilederFilter === 'veileder'}
                onChange={(e) => setVeilederFilter((prevState) => (prevState ? '' : e.target.value))}
                size={'small'}
              >
                Vis kun oppgaver jeg er veileder på
              </Switch>
              <Switch
                value="hasteoppgaver"
                checked={hasteoppgaverØverst}
                onChange={() => setHasteOppgaverØverst((prev) => !prev)}
                size={'small'}
              >
                Vis hastemarkeringer øverst
              </Switch>
            </HStack>
          </HStack>
          <HStack gap={'space-8'} paddingInline={'space-16'} paddingBlock={'space-8'}>
            <Label as="p" size={'small'}>
              Beskrivelse av køen:
            </Label>
            <BodyShort size={'small'}>{valgtKø?.beskrivelse}</BodyShort>
          </HStack>
        </VStack>
      </Box>
      <div className={styles.tabell}>
        <LedigeOppgaverFiltrering
          form={form}
          formFields={formFields}
          antallOppgaver={antallOppgaver}
          aktivKø={aktivKø}
          sattBehandlingstyperFilter={behandlingstyperFilterFraBackend}
        />
        {isLoading && <TabellSkeleton />}

        {!isLoading &&
          (oppgaver.length > 0 ? (
            <LedigeOppgaverTabell
              oppgaver={oppgaver}
              setSortBy={settMaksdatoTilpassetSort}
              sort={maksdatoTilpassetSort}
              revalidateFunction={mutate}
              aktivKø={aktivKø}
              visBeløpKolonne={valgtKø?.inneholderTilbakekreving ?? false}
              erNySakEtterOpphørKø={erValgtKøNySakEtterOpphør}
            />
          ) : (
            <BodyShort size={'small'} className={styles.ingenoppgaver}>
              Ingen oppgaver i valgt kø for valgt enhet
            </BodyShort>
          ))}
      </div>
      {kanLasteInnFlereOppgaver && (
        <HStack justify={'center'}>
          <Button
            onClick={async () => {
              setSize(size + 1);
            }}
            variant={'secondary'}
            className={'fit-content'}
            size={'small'}
            loading={isValidating}
          >
            Last inn flere
          </Button>
        </HStack>
      )}
    </VStack>
  );
};
