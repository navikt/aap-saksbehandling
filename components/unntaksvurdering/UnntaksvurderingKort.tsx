'use client';

import { BodyShort, Button, Detail, ExpansionCard, HStack, VStack } from '@navikt/ds-react';
import { Alert } from 'components/alert/Alert';
import { ReactNode, SubmitEventHandler, useState } from 'react';
import { VisningModus } from 'lib/types/visningTypes';
import { Sporing, VurdertAv1112 } from 'lib/types/unntaksvurderingTypes';
import { formaterDatoForFrontend } from 'lib/utils/date';

import styles from 'components/postmottak/vilkårskort/VilkårsKort.module.css';

interface Props {
  heading: string;
  id: string;
  children: ReactNode;
  onSubmit: SubmitEventHandler;
  isLoading: boolean;
  feilmelding?: string;
  knappTekst: string;
  visningModus: VisningModus;
  onEndre: () => void;
  onAvbryt: () => void;
  sporing?: Sporing | null;
}

/**
 * Ser ut som PostmottakVilkårskort, men er ikke knyttet til noen flyt.
 * Unntaksvurderingen er ren CRUD mot aap-unntaksvurdering.
 */
export const UnntaksvurderingKort = ({
  heading,
  id,
  children,
  onSubmit,
  isLoading,
  feilmelding,
  knappTekst,
  visningModus,
  onEndre,
  onAvbryt,
  sporing,
}: Props) => {
  const erAktiv = visningModus === VisningModus.AKTIV_UTEN_AVBRYT || visningModus === VisningModus.AKTIV_MED_AVBRYT;

  return (
    <ExpansionCard
      aria-label={heading}
      className={erAktiv ? styles.blå : styles.vilkårsKort}
      size="small"
      defaultOpen={true}
      id={id}
    >
      <ExpansionCard.Header className={styles.header}>
        <div className={styles.title}>
          <ExpansionCard.Title size="small">{heading}</ExpansionCard.Title>
        </div>
      </ExpansionCard.Header>
      <ExpansionCard.Content className={styles.content}>
        <form onSubmit={onSubmit} id={id} autoComplete="off">
          <VStack gap="space-16">
            {children}

            {feilmelding && (
              <Alert variant="error">
                <BodyShort style={{ whiteSpace: 'pre-wrap' }}>{feilmelding}</BodyShort>
              </Alert>
            )}

            <HStack justify="space-between" align="end">
              <HStack gap="space-16">
                {erAktiv && <Button loading={isLoading}>{knappTekst}</Button>}
                {visningModus === VisningModus.AKTIV_MED_AVBRYT && (
                  <Button type="button" variant="secondary" onClick={onAvbryt}>
                    Avbryt
                  </Button>
                )}
                {visningModus === VisningModus.LÅST_MED_ENDRE && (
                  <Button type="button" variant="secondary" onClick={onEndre}>
                    Endre
                  </Button>
                )}
              </HStack>
              {sporing && (
                <VStack align="baseline">
                  <Detail>
                    {erAutomatisk(sporing.vurdertAv)
                      ? `Vurdert automatisk, ${formaterDatoForFrontend(sporing.vurdertAv.dato)}`
                      : `Vurdert av ${formaterVurdertAv(sporing.vurdertAv)}`}
                  </Detail>
                  {sporing.besluttetAv && <Detail>{`Besluttet av ${formaterVurdertAv(sporing.besluttetAv)}`}</Detail>}
                </VStack>
              )}
            </HStack>
          </VStack>
        </form>
      </ExpansionCard.Content>
    </ExpansionCard>
  );
};

/** Som i Vilkårsoppsummering: navn (ident når navn mangler), enhet når den finnes, og dato. */
const formaterVurdertAv = ({ ident, ansattnavn, enhetsnavn, dato }: VurdertAv1112) =>
  [ansattnavn ?? ident, enhetsnavn, formaterDatoForFrontend(dato)].filter(Boolean).join(', ');

// Automatiske vurderinger fra Kelvin har ident "Kelvin"
const erAutomatisk = (vurdertAv: VurdertAv1112) => vurdertAv.ident === 'Kelvin';

/**
 * Kan ikke vurdere: låst uten endre. Har vurdering fra før: låst med endre. Ellers aktiv.
 */
export function useUnntaksvurderingVisning(kanVurdere: boolean, harVurdering: boolean, startIEndring = false) {
  const [endrer, setEndrer] = useState(startIEndring);

  let visningModus: VisningModus;
  if (!kanVurdere) visningModus = VisningModus.LÅST_UTEN_ENDRE;
  else if (!harVurdering) visningModus = VisningModus.AKTIV_UTEN_AVBRYT;
  else visningModus = endrer ? VisningModus.AKTIV_MED_AVBRYT : VisningModus.LÅST_MED_ENDRE;

  return {
    visningModus,
    formReadOnly: visningModus === VisningModus.LÅST_MED_ENDRE || visningModus === VisningModus.LÅST_UTEN_ENDRE,
    onEndre: () => setEndrer(true),
    avsluttEndring: () => setEndrer(false),
  };
}
