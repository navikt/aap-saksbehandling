import { StegTypeBeggeSteder } from 'lib/types/types';
import { clientLoggUmamiEvent } from 'lib/utils/umami/client';

export interface UmamiLenkeKlikkEvent {
  name: 'EKSTERN_LENKE_KLIKK';
  data: {
    lenketekst: string;
    steg?: StegTypeBeggeSteder;
  };
}

export function loggUmamiEksternLenkeKlikk(steg: StegTypeBeggeSteder | undefined, lenketekst: string) {
  clientLoggUmamiEvent('EKSTERN_LENKE_KLIKK', { lenketekst, ...(steg ? { steg } : {}) });
}
