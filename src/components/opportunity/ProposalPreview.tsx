
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ProposalItem, Proposal } from "@/types";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { DownloadButtons } from "@/components/downloads/DownloadButtons";

interface ProposalPreviewProps {
  formData: {
    proposalNumber?: string;
    clientName: string;
    expectedDeliveryDate: Date;
    paymentTerms: string;
    summary: string;
  };
  items: ProposalItem[];
  totalValue: number;
  version?: number;
  onDownload?: boolean;
}

const ProposalPreview = ({ formData, items, totalValue, version, onDownload = false }: ProposalPreviewProps) => {
  const currentDate = new Date();
  const calculatedTotal = items.reduce((sum, item) => sum + (item.totalCost || 0), 0);
  const finalTotal = totalValue || calculatedTotal;

  // Criar objeto Proposal para os botões de download
  const proposalForDownload: Proposal = {
    id: formData.proposalNumber || "PROP-001",
    proposalNumber: formData.proposalNumber || "PROP-001",
    clientCompanyName: formData.clientName,
    clientName: formData.clientName,
    status: "draft",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: "Sistema",
    version: version || 0,
    totalValue: finalTotal,
    expectedDeliveryDate: formData.expectedDeliveryDate.toISOString(),
    proposalValidityDays: 30,
    proposalValidityStart: new Date().toISOString(),
    proposalValidityEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    paymentTermsDays: 30,
    paymentTerms: formData.paymentTerms,
    dimensioningResponsible: "Sistema",
    contractualAdjustment: {
      indicator: "IPCA",
      percentage: 0,
      baseMonth: format(new Date(), "MMMM", { locale: ptBR })
    },
    serviceLocation: {
      address: "A definir",
      coordinates: { lat: 0, lng: 0 }
    },
    summary: formData.summary,
    items: items
  };

  return (
    <div className="space-y-8">
      {/* Download Buttons */}
      {onDownload && (
        <div className="flex justify-end">
          <DownloadButtons proposal={proposalForDownload} />
        </div>
      )}

      {/* Header */}
      <div className="border-b pb-4">
        <h2 className="text-2xl font-bold mb-2">Proposta Comercial</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="font-medium">Cliente:</p>
            <p className="text-lg">{formData.clientName}</p>
          </div>
          <div>
            <p className="font-medium">Proposta Nº:</p>
            <p className="text-lg">{formData.proposalNumber || "PROP-001"}</p>
          </div>
          <div className="md:text-right">
            <p className="font-medium">Revisão:</p>
            <p className="text-lg">{String(version || 0).padStart(2, '0')}</p>
          </div>
        </div>
        <div className="mt-4">
          <p className="font-medium">Data:</p>
          <p>{format(currentDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</p>
        </div>
      </div>

      {/* Summary */}
      <div>
        <h3 className="text-lg font-semibold mb-2">Resumo</h3>
        <p className="bg-muted/30 p-4 rounded-md">{formData.summary}</p>
      </div>

      {/* Items */}
      <div>
        <h3 className="text-lg font-semibold mb-2">Itens da Proposta</h3>
        {items.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-muted/50">
                  <th className="text-left py-3 px-2 border">Código</th>
                  <th className="text-left py-3 px-2 border">Item</th>
                  <th className="text-center py-3 px-2 border">UN</th>
                  <th className="text-right py-3 px-2 border">Quantidade</th>
                  <th className="text-right py-3 px-2 border">Preço Unit.</th>
                  <th className="text-right py-3 px-2 border">Preço Total</th>
                  <th className="text-center py-3 px-2 border">Subitens</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-t">
                    <td className="py-3 px-2 border">{item.code || "-"}</td>
                    <td className="py-3 px-2 border">
                      <div>
                        <div>{item.costItemName}</div>
                        {item.description && item.description !== item.costItemName && (
                          <div className="text-xs text-muted-foreground">{item.description}</div>
                        )}
                      </div>
                    </td>
                    <td className="text-center py-3 px-2 border">{item.unitOfMeasure}</td>
                    <td className="text-right py-3 px-2 border">{item.quantity}</td>
                    <td className="text-right py-3 px-2 border">{formatCurrency(item.unitCost || 0)}</td>
                    <td className="text-right py-3 px-2 border font-medium">{formatCurrency(item.totalCost || 0)}</td>
                    <td className="text-center py-3 px-2 border">
                      {item.elements && item.elements.length > 0 ? (
                        <Badge variant="outline">
                          {item.elements.length} subitens
                        </Badge>
                      ) : (
                        "-"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-muted/20 font-bold">
                  <td 
                    colSpan={5} 
                    className="text-right py-4 px-2 border">
                    Valor Total:
                  </td>
                  <td className="text-right py-4 px-2 border text-lg">
                    {formatCurrency(finalTotal)}
                  </td>
                  <td className="text-center py-4 px-2 border">
                    {items.reduce((sum, item) => sum + (item.elements?.length || 0), 0)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center bg-muted/20 rounded-md">
            <p className="text-muted-foreground">Nenhum item adicionado à proposta.</p>
          </div>
        )}
      </div>

      {/* Terms */}
      <div>
        <h3 className="text-lg font-semibold mb-2">Condições</h3>
        <div className="space-y-2">
          <div className="flex flex-col sm:flex-row sm:gap-2">
            <p className="font-medium">Data de Entrega Prevista:</p>
            <p>{format(formData.expectedDeliveryDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</p>
          </div>
          <div className="flex flex-col sm:flex-row sm:gap-2">
            <p className="font-medium">Condições de Pagamento:</p>
            <p>{formData.paymentTerms}</p>
          </div>
        </div>
      </div>

      {/* Legal */}
      <div className="border-t pt-4 text-sm text-muted-foreground">
        <p>Esta proposta é válida por 30 dias a partir da data de envio.</p>
        <p className="mt-2">Aguardando análise e definição de preços pelo analista de precificação.</p>
      </div>
    </div>
  );
};

export default ProposalPreview;
