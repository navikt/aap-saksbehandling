'use client';

import { useEffect, useState } from 'react';
import { BodyShort, Button, HStack, Tabs, Tooltip } from '@navikt/ds-react';
import { Alert } from 'components/alert/Alert';
import { Dokument } from 'lib/types/postmottakTypes';
import { ExpandIcon, ShrinkIcon } from '@navikt/aksel-icons';

import styles from './Dokumentvisning.module.css';
import { postmottakHentDokumentClient } from 'lib/postmottakClientApi';

interface Props {
  journalpostId: number;
  dokumenter: Dokument[];
  setIsExpandedAction: (isExpanded: boolean) => void;
  isExpanded: boolean;
  /** Må være stabil mellom renders (modulfunksjon eller useCallback), ellers hentes dokumentet på nytt. */
  hentDokument?: (journalpostId: number, dokumentInfoId: string) => Promise<Blob>;
}

export const Dokumentvisning = ({
  journalpostId,
  dokumenter,
  setIsExpandedAction,
  isExpanded,
  hentDokument = postmottakHentDokumentClient,
}: Props) => {
  const [valgtDokumentInfoId, setValgtDokumentInfoId] = useState<string | undefined>(
    dokumenter && dokumenter.length > 0 ? dokumenter[0].dokumentInfoId : undefined
  );

  const [dataUri, setDataUri] = useState<string>();
  const [feil, setFeil] = useState(false);

  useEffect(() => {
    let objectURL: string | undefined;
    let avbrutt = false;

    const hentValgtDokument = async (dokumentInfoId: string) => {
      setFeil(false);
      try {
        const blob = await hentDokument(journalpostId, dokumentInfoId);
        if (avbrutt) return;
        objectURL = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
        setDataUri(objectURL);
      } catch {
        if (!avbrutt) {
          setDataUri(undefined);
          setFeil(true);
        }
      }
    };

    if (valgtDokumentInfoId) {
      hentValgtDokument(valgtDokumentInfoId);
    }

    return () => {
      avbrutt = true;
      if (objectURL) {
        URL.revokeObjectURL(objectURL);
      }
    };
  }, [valgtDokumentInfoId, journalpostId, hentDokument]);

  return (
    <div className={styles.dokumentvisning}>
      <HStack gap={'space-8'} align={'center'}>
        <div className={styles.ekspanderknapp}>
          <Button
            variant={'tertiary'}
            size={'small'}
            icon={isExpanded ? <ShrinkIcon /> : <ExpandIcon />}
            type={'button'}
            onClick={() => setIsExpandedAction(!isExpanded)}
          />
        </div>
        <Tabs defaultValue="0" size="medium">
          <Tabs.List>
            {dokumenter.map((dokument, index) => (
              <Tooltip
                key={dokument.dokumentInfoId}
                content={[dokument.tittel, `Journalpost ${journalpostId}`].filter(Boolean).join(', ')}
                describesChild
              >
                <Tabs.Tab
                  value={`${index}`}
                  label={
                    <div style={{ maxWidth: '200px' }}>
                      <BodyShort truncate>{dokument.tittel}</BodyShort>
                    </div>
                  }
                  onClick={() => setValgtDokumentInfoId(dokument.dokumentInfoId)}
                />
              </Tooltip>
            ))}
          </Tabs.List>
        </Tabs>
      </HStack>
      {feil && <Alert variant="error">Kunne ikke hente dokumentet.</Alert>}
      {dataUri && !feil && (
        <div className={styles.pdf}>
          <iframe className={styles.iframe} src={dataUri} title="Dokumentvisning" />
        </div>
      )}
    </div>
  );
};
