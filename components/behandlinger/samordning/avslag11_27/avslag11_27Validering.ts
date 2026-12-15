import { Avslag11_27Grunnlag } from 'lib/types/types';
import { formaterDatoForFrontend } from 'lib/utils/date';

type Krav = Avslag11_27Grunnlag['krav'][number];

export function formaterKravSomMåAvslås(krav: Krav[]): string {
  const datoer = krav.map((k) => formaterDatoForFrontend(k.søknadsdato));
  return datoer.length > 1 ? `${datoer.slice(0, -1).join(', ')} og ${datoer.at(-1)}` : (datoer[0] ?? '');
}
