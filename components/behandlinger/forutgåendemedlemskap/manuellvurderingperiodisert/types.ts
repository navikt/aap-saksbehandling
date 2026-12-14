import { JaEllerNei } from 'lib/utils/form';
import { AutomatiskLovvalgOgMedlemskapVurdering, VurderingFormMeta } from 'lib/types/types';

export type ForutgåendeMedlemskapVurderingForm = {
  vurderinger: ForutgåendeMedlemskapManuellVurderingForm[];
};

export interface ForutgåendeMedlemskapManuellVurderingForm extends VurderingFormMeta {
  begrunnelse: string;
  harForutgåendeMedlemskap?: JaEllerNei;
  unntaksvilkår?: 'A' | 'B' | 'Nei';
  fraDato: string;
  delvurderinger?: AutomatiskLovvalgOgMedlemskapVurdering; // Kun for visning, ikke for innsending
}

// TODO denne er midlertidig inntil alle mellomlagrede vurderinger har blitt periodisert (https://jira.adeo.no/browse/FAGSYSTEM-405014)
export type ForutgåendeMedlemskapVurderingFormIkkePeriodisert = {
  overstyring: boolean;
  begrunnelse: string;
  harForutgåendeMedlemskap?: JaEllerNei;
  unntaksvilkår?: string;
};
