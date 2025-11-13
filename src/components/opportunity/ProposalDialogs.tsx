
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ProposalItem } from "@/types";
import ProposalPreview from "./ProposalPreview";

interface PreviewDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  formData: {
    clientName: string;
    expectedDeliveryDate: Date;
    paymentTerms: string;
    summary: string;
  };
  items: ProposalItem[];
  totalValue: number;
}

export const PreviewDialog = ({
  isOpen,
  onOpenChange,
  formData,
  items,
  totalValue,
}: PreviewDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Pré-visualização da Proposta</DialogTitle>
          <DialogDescription>
            Revise os dados da proposta antes de salvar ou enviar
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <ProposalPreview 
            formData={formData}
            items={items}
            totalValue={totalValue}
            onDownload={true}
          />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

interface SendDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSend: () => void;
  isSending: boolean;
}

export const SendDialog = ({ 
  isOpen, 
  onOpenChange, 
  onSend, 
  isSending 
}: SendDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enviar para Revisão</DialogTitle>
          <DialogDescription>
            Ao enviar para revisão, o analista de precificação receberá esta proposta para validação.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <p>Tem certeza que deseja enviar esta proposta para revisão?</p>
          <p className="text-sm text-muted-foreground mt-2">
            Uma vez enviada, você não poderá editar a proposta até que ela seja revisada.
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSending}>
            Cancelar
          </Button>
          <Button onClick={onSend} disabled={isSending}>
            {isSending ? "Enviando..." : "Confirmar Envio"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
