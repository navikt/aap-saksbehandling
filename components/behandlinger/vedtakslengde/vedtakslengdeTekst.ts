import { VedtakslengdeBeslutning } from 'lib/types/types';
import { formatDatoMedMånedsnavn } from 'lib/utils/date';

export function vedtakslengdeOverskrift(endring: VedtakslengdeBeslutning['endring'], sluttdato: string): string {
  const dato = formatDatoMedMånedsnavn(sluttdato);

  switch (endring) {
    case 'FØRSTE':
      return `Vedtak til og med ${dato}`;
    case 'FORLENGET':
      return `Forlenget til og med ${dato}`;
    case 'BEHOLDT':
      return `Sluttdato beholdt: ${dato}`;
    case 'FORKORTET':
      return `Sluttdato endret til ${dato}`;
  }
}
