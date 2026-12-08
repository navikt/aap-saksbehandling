'use client';

import { useEffect, useState } from 'react';
import { erGyldigString, lesPersonfanemelding } from 'lib/utils/personfanemeldinger';

export type AndreApnePersonerStatus = 'ingen-konflikt' | 'flere-personer' | 'utilgjengelig';

const KANALNAVN = 'kelvin-personfaner-v1';
const PULS_MS = 30_000;
const UTLØP_MS = 90_000;

/**
 * Følger med på åpne faner for ulike personer i samme nettleserprofil.
 */
export function useAndreApnePersoner(personReferanse: string): AndreApnePersonerStatus {
  const normalisertPersonReferanse = erGyldigString(personReferanse)
    ? personReferanse.toLowerCase()
    : personReferanse;
  const [statusForPerson, setStatusForPerson] = useState<{
    personReferanse: string;
    status: AndreApnePersonerStatus;
  }>({ personReferanse: normalisertPersonReferanse, status: 'ingen-konflikt' });

  useEffect(() => {
    let aktiv = true;
    let tilkobling: { kanal: BroadcastChannel; tabId: string } | null = null;
    const peers = new Map<string, { personReferanse: string; sistSett: number }>();

    const settStatus = (status: AndreApnePersonerStatus) => {
      if (!aktiv) return;
      setStatusForPerson((forrige) =>
        forrige.personReferanse === normalisertPersonReferanse && forrige.status === status
          ? forrige
          : { personReferanse: normalisertPersonReferanse, status }
      );
    };

    const oppdaterKonflikt = () => {
      const nå = Date.now();
      for (const [tabId, peer] of peers) {
        if (nå - peer.sistSett > UTLØP_MS) peers.delete(tabId);
      }
      const konflikt = [...peers.values()].some((peer) => peer.personReferanse !== normalisertPersonReferanse);
      settStatus(konflikt ? 'flere-personer' : 'ingen-konflikt');
    };

    const lukkTilkobling = (sendLeave: boolean) => {
      const gammelTilkobling = tilkobling;
      if (!gammelTilkobling) return;
      tilkobling = null;

      if (sendLeave) {
        try {
          gammelTilkobling.kanal.postMessage({
            v: 1,
            type: 'leave',
            tabId: gammelTilkobling.tabId,
          });
        } catch {
          settStatus('utilgjengelig');
        }
      }

      gammelTilkobling.kanal.onmessage = null;
      try {
        gammelTilkobling.kanal.close();
      } catch {
        // En allerede lukket kanal kan ignoreres.
      }
    };

    const send = (melding: { type: 'hello' | 'state' }) => {
      const aktivTilkobling = tilkobling;
      if (!aktivTilkobling) return;
      try {
        aktivTilkobling.kanal.postMessage({
          v: 1,
          type: melding.type,
          tabId: aktivTilkobling.tabId,
          personReferanse: normalisertPersonReferanse,
        });
      } catch {
        lukkTilkobling(false);
        peers.clear();
        settStatus('utilgjengelig');
      }
    };

    const åpneTilkobling = () => {
      if (!aktiv || tilkobling) return;
      try {
        if (typeof BroadcastChannel === 'undefined' || typeof crypto.randomUUID !== 'function') {
          settStatus('utilgjengelig');
          return;
        }

        const tabId = crypto.randomUUID().toLowerCase();
        if (!erGyldigString(tabId)) {
          settStatus('utilgjengelig');
          return;
        }

        const kanal = new BroadcastChannel(KANALNAVN);
        const nyTilkobling = { kanal, tabId };
        tilkobling = nyTilkobling;
        peers.clear();
        settStatus('ingen-konflikt');
        kanal.onmessage = (event: MessageEvent<unknown>) => {
          if (!aktiv || tilkobling !== nyTilkobling) return;
          const melding = lesPersonfanemelding(event.data);
          if (!melding || melding.tabId === tabId) return;

          if (melding.type === 'leave') {
            peers.delete(melding.tabId);
            oppdaterKonflikt();
            return;
          }

          peers.set(melding.tabId, {
            personReferanse: melding.personReferanse,
            sistSett: Date.now(),
          });
          oppdaterKonflikt();
          if (melding.type === 'hello') send({ type: 'state' });
        };
        send({ type: 'hello' });
      } catch {
        lukkTilkobling(false);
        settStatus('utilgjengelig');
      }
    };

    if (!erGyldigString(personReferanse)) {
      settStatus('utilgjengelig');
      return () => {
        aktiv = false;
        lukkTilkobling(true);
        peers.clear();
      };
    }

    åpneTilkobling();

    const puls = window.setInterval(() => {
      if (!tilkobling) return;
      oppdaterKonflikt();
      send({ type: 'state' });
    }, PULS_MS);

    const annonserIgjen = () => {
      if (!aktiv) return;
      if (tilkobling) send({ type: 'hello' });
      else åpneTilkobling();
    };
    const vedSynlighet = () => {
      if (document.visibilityState === 'visible') annonserIgjen();
      // Skjulte faner får strupet intervall, så vi sier fra før det skjer.
      else send({ type: 'state' });
    };
    const vedSidevisning = (event: PageTransitionEvent) => {
      if (event.persisted) annonserIgjen();
    };
    const vedSideskjul = () => {
      lukkTilkobling(true);
      peers.clear();
      oppdaterKonflikt();
    };

    window.addEventListener('focus', annonserIgjen);
    document.addEventListener('visibilitychange', vedSynlighet);
    document.addEventListener('resume', annonserIgjen);
    window.addEventListener('pageshow', vedSidevisning);
    window.addEventListener('pagehide', vedSideskjul);

    return () => {
      aktiv = false;
      window.clearInterval(puls);
      window.removeEventListener('focus', annonserIgjen);
      document.removeEventListener('visibilitychange', vedSynlighet);
      document.removeEventListener('resume', annonserIgjen);
      window.removeEventListener('pageshow', vedSidevisning);
      window.removeEventListener('pagehide', vedSideskjul);
      lukkTilkobling(true);
      peers.clear();
    };
  }, [personReferanse, normalisertPersonReferanse]);

  return statusForPerson.personReferanse === normalisertPersonReferanse ? statusForPerson.status : 'ingen-konflikt';
}
