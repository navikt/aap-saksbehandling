import { act, cleanup, renderHook } from '@testing-library/react';
import { StrictMode, type PropsWithChildren } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAndreApnePersoner } from './useAndreApnePersoner';

const PERSON_A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const PERSON_B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

class FalskBroadcastChannel {
  static kanaler: FalskBroadcastChannel[] = [];
  static feilVedOpprettelse = false;
  static feilVedSending = false;

  onmessage: ((event: MessageEvent<unknown>) => void) | null = null;
  lukket = false;
  sendteMeldinger: unknown[] = [];

  constructor() {
    if (FalskBroadcastChannel.feilVedOpprettelse) throw new Error('opprettingsfeil');
    FalskBroadcastChannel.kanaler.push(this);
  }

  postMessage(melding: unknown) {
    if (this.lukket || FalskBroadcastChannel.feilVedSending) throw new Error('sendefeil');
    const snapshot = typeof melding === 'object' && melding !== null ? { ...melding } : melding;
    this.sendteMeldinger.push(snapshot);
    const mottakere = FalskBroadcastChannel.kanaler.filter((kanal) => kanal !== this && !kanal.lukket);
    void Promise.resolve().then(() => {
      for (const kanal of mottakere) {
        if (!kanal.lukket) kanal.onmessage?.({ data: snapshot } as MessageEvent);
      }
    });
  }

  close() {
    this.lukket = true;
  }

  static kringkast(melding: unknown) {
    const snapshot = typeof melding === 'object' && melding !== null ? { ...melding } : melding;
    void Promise.resolve().then(() => {
      for (const kanal of FalskBroadcastChannel.kanaler) {
        if (!kanal.lukket) kanal.onmessage?.({ data: snapshot } as MessageEvent);
      }
    });
  }
}

let nesteTabId = 1;
const uuid = () => `00000000-0000-4000-8000-${String(nesteTabId++).padStart(12, '0')}`;

async function leverMeldinger() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

beforeEach(() => {
  FalskBroadcastChannel.kanaler = [];
  FalskBroadcastChannel.feilVedOpprettelse = false;
  FalskBroadcastChannel.feilVedSending = false;
  nesteTabId = 1;
  vi.useFakeTimers();
  vi.stubGlobal('BroadcastChannel', FalskBroadcastChannel);
  vi.spyOn(crypto, 'randomUUID').mockImplementation(uuid);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('useAndreApnePersoner', () => {
  it('utveksler hello og state, og varsler ikke for flere faner på samme person', async () => {
    const første = renderHook(() => useAndreApnePersoner(PERSON_A));
    const andre = renderHook(() => useAndreApnePersoner(PERSON_A.toUpperCase()));
    await leverMeldinger();

    expect(FalskBroadcastChannel.kanaler[0].sendteMeldinger).toEqual(
      expect.arrayContaining([expect.objectContaining({ type: 'hello' }), expect.objectContaining({ type: 'state' })])
    );
    expect(første.result.current).toBe('ingen-konflikt');
    expect(andre.result.current).toBe('ingen-konflikt');
  });

  it('beholder varselet til siste fane med en annen person er lukket', async () => {
    const første = renderHook(() => useAndreApnePersoner(PERSON_A));
    const andre = renderHook(() => useAndreApnePersoner(PERSON_B));
    const tredje = renderHook(() => useAndreApnePersoner(PERSON_B));
    await leverMeldinger();

    expect(første.result.current).toBe('flere-personer');
    expect(andre.result.current).toBe('flere-personer');
    expect(tredje.result.current).toBe('flere-personer');

    tredje.unmount();
    await leverMeldinger();
    expect(første.result.current).toBe('flere-personer');

    andre.unmount();
    await leverMeldinger();
    expect(første.result.current).toBe('ingen-konflikt');
  });

  it('oppdaterer personen på samme monterte hook og fjerner peer ved leave', async () => {
    const første = renderHook(({ person }: { person: string }) => useAndreApnePersoner(person), {
      initialProps: { person: PERSON_A },
    });
    const andre = renderHook(() => useAndreApnePersoner(PERSON_B));
    await leverMeldinger();
    expect(første.result.current).toBe('flere-personer');

    første.rerender({ person: PERSON_B });
    await leverMeldinger();
    expect(første.result.current).toBe('ingen-konflikt');
    expect(andre.result.current).toBe('ingen-konflikt');

    andre.unmount();
    await leverMeldinger();
    expect(første.result.current).toBe('ingen-konflikt');
  });

  it('fjerner konflikt når den andre fanen avmonteres', async () => {
    const første = renderHook(() => useAndreApnePersoner(PERSON_A));
    const andre = renderHook(() => useAndreApnePersoner(PERSON_B));
    await leverMeldinger();
    expect(første.result.current).toBe('flere-personer');

    andre.unmount();
    await leverMeldinger();
    expect(første.result.current).toBe('ingen-konflikt');
  });

  it('fjerner foreldede peers etter utløp dersom heartbeat ikke lenger kommer', async () => {
    const første = renderHook(() => useAndreApnePersoner(PERSON_A));
    renderHook(() => useAndreApnePersoner(PERSON_B));
    await leverMeldinger();
    expect(første.result.current).toBe('flere-personer');

    FalskBroadcastChannel.kanaler[1].close();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(210_000);
    });
    expect(første.result.current).toBe('ingen-konflikt');
  });

  it('beholder konflikten mens begge faner fortsetter å sende heartbeat', async () => {
    const første = renderHook(() => useAndreApnePersoner(PERSON_A));
    const andre = renderHook(() => useAndreApnePersoner(PERSON_B));
    await leverMeldinger();
    expect(første.result.current).toBe('flere-personer');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(210_000);
    });
    await leverMeldinger();

    expect(første.result.current).toBe('flere-personer');
    expect(andre.result.current).toBe('flere-personer');
  });

  it('håndterer BFCache, focus og synlighet ved å annonsere på nytt', async () => {
    renderHook(() => useAndreApnePersoner(PERSON_A));
    const førsteKanal = FalskBroadcastChannel.kanaler[0];
    expect(førsteKanal.sendteMeldinger).toHaveLength(1);

    const pagehide = new Event('pagehide');
    Object.defineProperty(pagehide, 'persisted', { value: true });
    act(() => window.dispatchEvent(pagehide));
    expect(førsteKanal.lukket).toBe(true);

    const pageshow = new Event('pageshow');
    Object.defineProperty(pageshow, 'persisted', { value: true });
    act(() => window.dispatchEvent(pageshow));
    const gjenåpnetKanal = FalskBroadcastChannel.kanaler[1];
    expect(gjenåpnetKanal.sendteMeldinger).toEqual([expect.objectContaining({ type: 'hello' })]);

    act(() => window.dispatchEvent(new Event('focus')));
    expect(gjenåpnetKanal.sendteMeldinger.at(-1)).toEqual(expect.objectContaining({ type: 'hello' }));

    const tidligereSynlighet = Object.getOwnPropertyDescriptor(document, 'visibilityState');
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'visible' });
    act(() => document.dispatchEvent(new Event('visibilitychange')));
    expect(gjenåpnetKanal.sendteMeldinger.at(-1)).toEqual(expect.objectContaining({ type: 'hello' }));
    act(() => document.dispatchEvent(new Event('resume')));
    expect(gjenåpnetKanal.sendteMeldinger.at(-1)).toEqual(expect.objectContaining({ type: 'hello' }));
    if (tidligereSynlighet) Object.defineProperty(document, 'visibilityState', tidligereSynlighet);
    else Reflect.deleteProperty(document, 'visibilityState');
  });

  it('viser utilgjengelig status for ugyldig referanse og håndterer manglende eller feilende kanal', () => {
    const ugyldig = renderHook(() => useAndreApnePersoner('123'));
    expect(ugyldig.result.current).toBe('utilgjengelig');
    expect(FalskBroadcastChannel.kanaler).toHaveLength(0);
    ugyldig.unmount();

    vi.spyOn(crypto, 'randomUUID').mockReturnValue('ugyldig');
    const ugyldigTabId = renderHook(() => useAndreApnePersoner(PERSON_A));
    expect(ugyldigTabId.result.current).toBe('utilgjengelig');
    expect(FalskBroadcastChannel.kanaler).toHaveLength(0);
    ugyldigTabId.unmount();
    vi.spyOn(crypto, 'randomUUID').mockImplementation(uuid);

    vi.stubGlobal('BroadcastChannel', undefined);
    const manglende = renderHook(() => useAndreApnePersoner(PERSON_A));
    expect(manglende.result.current).toBe('utilgjengelig');
    manglende.unmount();

    vi.stubGlobal('BroadcastChannel', FalskBroadcastChannel);
    FalskBroadcastChannel.feilVedOpprettelse = true;
    const opprettingsfeil = renderHook(() => useAndreApnePersoner(PERSON_A));
    expect(opprettingsfeil.result.current).toBe('utilgjengelig');
    opprettingsfeil.unmount();

    FalskBroadcastChannel.feilVedOpprettelse = false;
    FalskBroadcastChannel.feilVedSending = true;
    const sendefeil = renderHook(() => useAndreApnePersoner(PERSON_A));
    expect(sendefeil.result.current).toBe('utilgjengelig');
  });

  it('ignorerer ugyldige meldinger og lukker StrictMode-tilkoblinger ved opprydding', async () => {
    const wrapper = ({ children }: PropsWithChildren) => <StrictMode>{children}</StrictMode>;
    const resultat = renderHook(() => useAndreApnePersoner(PERSON_A), { wrapper });
    await leverMeldinger();

    FalskBroadcastChannel.kringkast({
      v: 1,
      type: 'state',
      tabId: '00000000-0000-4000-8000-000000000099',
      personReferanse: PERSON_B,
      ekstra: true,
    });
    await leverMeldinger();
    expect(resultat.result.current).toBe('ingen-konflikt');

    resultat.unmount();
    expect(FalskBroadcastChannel.kanaler.every((kanal) => kanal.lukket)).toBe(true);
  });
});
