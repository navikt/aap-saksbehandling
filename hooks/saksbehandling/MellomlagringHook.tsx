'use client';

import { Behovstype } from 'lib/utils/form';
import { clientLagreMellomlagring, clientSlettMellomlagring } from 'lib/clientApi';
import { useParamsMedType } from 'hooks/saksbehandling/BehandlingHook';
import { isSuccess } from 'lib/utils/api';
import { MellomlagretVurdering } from 'lib/types/types';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { cloneDeep, debounce, isEqual, isPlainObject } from 'lodash';
import { UseFormReturn } from 'react-hook-form';
import { useFlyt } from 'hooks/saksbehandling/FlytHook';
import { useBekreftVurderingerGrunnlag } from 'hooks/saksbehandling/BekrefteVurderingerHook';

/**
 * Sjekker om skjemaet er likt default values i skjemaet. Bare feltene som finnes i skjemaet sammenlignes, fordi skjema med
 * `shouldUnregister: true` mangler felt som ikke er på skjermen.
 */
function erLikOpprinneligSkjema(nåVerdierFraSkjema: unknown, opprinneligeVerdier: unknown): boolean {
  if (Array.isArray(nåVerdierFraSkjema) && Array.isArray(opprinneligeVerdier)) {
    return (
      nåVerdierFraSkjema.length === opprinneligeVerdier.length &&
      nåVerdierFraSkjema.every((verdi, indeks) => erLikOpprinneligSkjema(verdi, opprinneligeVerdier[indeks]))
    );
  }

  if (isPlainObject(nåVerdierFraSkjema) && isPlainObject(opprinneligeVerdier)) {
    const skjema = nåVerdierFraSkjema as Record<string, unknown>;
    const fasitObjekt = opprinneligeVerdier as Record<string, unknown>;
    return Object.keys(skjema).every((felt) => erLikOpprinneligSkjema(skjema[felt], fasitObjekt[felt]));
  }

  return isEqual(nåVerdierFraSkjema, opprinneligeVerdier);
}

export function useMellomlagring<T extends object>(
  behovstype: Behovstype,
  initialMellomlagring: MellomlagretVurdering | undefined,
  form: UseFormReturn<T>
): {
  slettMellomlagring: (callback?: () => void) => void;
  mellomlagretVurdering?: MellomlagretVurdering;
  nullstillMellomlagretVurdering: () => void;
} {
  const { behandlingsreferanse } = useParamsMedType();
  const { flyt } = useFlyt();
  const { refetchBekreftVurderingerGrunnlagClient } = useBekreftVurderingerGrunnlag();

  // Det vi sist sendte til lagring. Brukes for å ikke lagre det samme to ganger.
  const sistLagredeVerdierRef = useRef<unknown>(undefined);

  const [mellomlagretVurdering, setMellomlagretVurdering] = useState<MellomlagretVurdering | undefined>(
    initialMellomlagring
  );

  const lagreMellomlagring = useCallback(
    async (vurdering: object) => {
      sistLagredeVerdierRef.current = cloneDeep(vurdering);
      const res = await clientLagreMellomlagring({
        avklaringsbehovkode: behovstype,
        behandlingsReferanse: behandlingsreferanse,
        data: JSON.stringify(vurdering),
      });

      if (isSuccess(res)) {
        setMellomlagretVurdering(res.data.mellomlagretVurdering);

        if (flyt?.aktivtSteg === 'BEKREFT_VURDERINGER_OPPFØLGING') {
          refetchBekreftVurderingerGrunnlagClient();
        }
      }
    },
    [behovstype, behandlingsreferanse, flyt?.aktivtSteg, refetchBekreftVurderingerGrunnlagClient]
  );

  const debouncedLagreMellomlagring = useMemo(() => debounce(lagreMellomlagring, 3000), [lagreMellomlagring]);

  const isSubmitting = form.formState.isSubmitting;

  // Vi må avbryte lagring når bruker løser behov
  useEffect(() => {
    if (isSubmitting) {
      debouncedLagreMellomlagring.cancel();
    }
  }, [isSubmitting, debouncedLagreMellomlagring]);

  useEffect(() => {
    const unsubscribe = form.subscribe({
      formState: {
        values: true,
        isDirty: true,
      },
      callback: ({ values, isDirty, defaultValues }) => {
        const harAlleredeLagretUtkast = sistLagredeVerdierRef.current !== undefined;
        const verdierViSammenlignerMed = harAlleredeLagretUtkast ? sistLagredeVerdierRef.current : defaultValues;

        // Skjemaet er tilbake til det som allerede er lagret (eller startverdiene), så en ventende lagring er unødvendig.
        // Dette dekker også reset, når felt forsvinner fra skjermen og når behovet er løst.
        if (erLikOpprinneligSkjema(values, verdierViSammenlignerMed)) {
          debouncedLagreMellomlagring.cancel();
          return;
        }

        // Når vi allerede har lagret et utkast må også endringer tilbake til startverdiene lagres
        if (isDirty || harAlleredeLagretUtkast) {
          debouncedLagreMellomlagring(values);
        }
      },
    });

    return () => {
      debouncedLagreMellomlagring.cancel();
      unsubscribe();
    };
  }, [form, debouncedLagreMellomlagring]);

  async function slettMellomlagring(callback?: () => void) {
    debouncedLagreMellomlagring.cancel();
    sistLagredeVerdierRef.current = undefined;

    const res = await clientSlettMellomlagring({
      behandlingsreferanse: behandlingsreferanse,
      behovstype: behovstype,
    });

    if (isSuccess(res)) {
      setMellomlagretVurdering(undefined);

      if (flyt?.aktivtSteg === 'BEKREFT_VURDERINGER_OPPFØLGING') {
        refetchBekreftVurderingerGrunnlagClient();
      }

      if (callback) {
        callback();
      }
    }
  }

  function nullstillMellomlagretVurdering() {
    debouncedLagreMellomlagring.cancel();
    // Verdiene som akkurat er løst skal ikke lagres på nytt
    sistLagredeVerdierRef.current = cloneDeep(form.getValues());

    setMellomlagretVurdering(undefined);
  }

  return {
    slettMellomlagring,
    nullstillMellomlagretVurdering,
    mellomlagretVurdering,
  };
}
