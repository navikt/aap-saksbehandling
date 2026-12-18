import { Button, Dialog, VStack } from '@navikt/ds-react';
import { Alert } from 'components/alert/Alert';
import { FormField } from 'components/form/FormField';
import { useConfigForm } from 'components/form/FormHook';
import { clientKnyttTilAnnenSak } from 'lib/dokumentClientApi';
import { isError, isSuccess } from 'lib/utils/api';
import { useId, useState } from 'react';

export interface KnyttTilAnnenSakRequest {
  bruker: {
    id: string;
    idType: string;
  };
  fagsakId: string;
  fagsaksystem: string;
  tema?: string | null;
}

export interface KnyttTilAnnenSakResponse {
  nyJournalpostId: string;
}

export const KnyttTilSakModal = ({
  journalpostId,
  tema,
  saksnummer,
  brukerIdent,
  isOpen,
  onClose,
  onSuccess,
}: {
  journalpostId: string;
  tema: string;
  saksnummer: string;
  brukerIdent: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) => {
  const [error, setError] = useState<string>();
  const [isLoading, setIsLoading] = useState(false);
  const formId = useId();
  const { form, formFields } = useConfigForm<{ temavalg: string }>({
    temavalg: {
      type: 'radio',
      label: 'Hvilket tema skal journalposten knyttes til?',
      options: [
        { value: 'AAP', label: 'Knytt til AAP' },
        { value: tema, label: `Behold nåværende tema (${tema})` },
      ],
      rules: { required: 'Du må velge hvilket tema journalposten skal knyttes til.' },
    },
  });

  const lukkModal = () => {
    form.reset({ temavalg: '' });
    setError(undefined);
    onClose();
  };

  const skalVelgeTema = tema !== 'AAP';

  const knyttTilAktivSak = async ({ temavalg }: { temavalg: string }) => {
    setIsLoading(true);
    setError(undefined);

    if (skalVelgeTema && !temavalg) {
      setError('Du må velge hvilket tema journalposten skal knyttes til.');
      setIsLoading(false);
      return;
    }

    const result = await clientKnyttTilAnnenSak(journalpostId, {
      bruker: {
        id: brukerIdent,
        idType: 'FNR',
      },
      fagsakId: saksnummer,
      fagsaksystem: 'KELVIN',
      tema: temavalg === 'AAP' ? 'AAP' : tema,
    });

    if (isSuccess(result)) {
      setIsLoading(false);
      form.reset({ temavalg: '' });
      onSuccess();
    } else if (isError(result)) {
      setError('En ukjent feil oppsto');
      setIsLoading(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) lukkModal();
      }}
    >
      <Dialog.Popup width="large" closeOnOutsideClick={false}>
        <Dialog.Header>
          <Dialog.Title>Knytt til sak</Dialog.Title>
        </Dialog.Header>
        <Dialog.Body>
          <VStack gap="space-16">
            <form id={formId} onSubmit={form.handleSubmit(knyttTilAktivSak)}>
              {skalVelgeTema && <FormField form={form} formField={formFields.temavalg} readOnly={isLoading} />}
            </form>

            {((skalVelgeTema && !!form.watch('temavalg')) || tema === 'AAP') && (
              <Alert variant="info">
                Når du knytter en journalpost til sak lager du en kopi av journalposten som knyttes til denne saken.
                <br />
                Journalposten vil knyttes til sak {saksnummer} med tema {form.watch('temavalg') || tema}.
              </Alert>
            )}
          </VStack>
        </Dialog.Body>

        {error && <Alert variant="error">{error}</Alert>}

        <Dialog.Footer>
          <Button type="submit" form={formId} loading={isLoading}>
            Ja, knytt til sak
          </Button>
          <Button variant="secondary" disabled={isLoading} onClick={lukkModal}>
            Nei, avbryt
          </Button>
        </Dialog.Footer>
      </Dialog.Popup>
    </Dialog>
  );
};
