export type Personfanemelding =
  { v: 1; type: 'hello' | 'state'; tabId: string; personReferanse: string } | { v: 1; type: 'leave'; tabId: string };

export function erGyldigString(verdi: unknown): verdi is string {
  return typeof verdi === 'string' && !!verdi;
}

export function lesPersonfanemelding(verdi: unknown): Personfanemelding | null {
  if (
    typeof verdi !== 'object' ||
    verdi === null ||
    !('v' in verdi) ||
    verdi.v !== 1 ||
    !('type' in verdi) ||
    !('tabId' in verdi) ||
    !erGyldigString(verdi.tabId)
  ) {
    return null;
  }

  if (verdi.type === 'leave' && Object.keys(verdi).length === 3) {
    return { v: 1, type: 'leave', tabId: verdi.tabId.toLowerCase() };
  }

  console.log('verdi', verdi);

  if (
    (verdi.type === 'hello' || verdi.type === 'state') &&
    Object.keys(verdi).length === 4 &&
    'personReferanse' in verdi &&
    erGyldigString(verdi.personReferanse)
  ) {
    return {
      v: 1,
      type: verdi.type,
      tabId: verdi.tabId.toLowerCase(),
      personReferanse: verdi.personReferanse.toLowerCase(),
    };
  }

  return null;
}
