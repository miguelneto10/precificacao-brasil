
import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Proposal } from "@/types";
import { toast } from "@/hooks/use-toast";
import { generatePDF } from "@/utils/pdfGenerator";
import { generateExcel } from "@/utils/excelGenerator";

interface DownloadButtonsProps {
  proposal: Proposal;
  onDownloadPdf?: () => void;
  onDownloadExcel?: () => void;
}

export const DownloadButtons = ({ 
  proposal, 
  onDownloadPdf, 
  onDownloadExcel 
}: DownloadButtonsProps) => {
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [downloadingExcel, setDownloadingExcel] = useState(false);

  const handleDownloadPdf = async () => {
    setDownloadingPdf(true);
    try {
      await generatePDF(proposal);
      toast({
        title: "Download iniciado",
        description: "O arquivo PDF será baixado em instantes",
      });
      onDownloadPdf?.();
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível gerar o PDF",
        variant: "destructive",
      });
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDownloadExcel = async () => {
    setDownloadingExcel(true);
    try {
      await generateExcel(proposal);
      toast({
        title: "Download iniciado",
        description: "O arquivo Excel será baixado em instantes",
      });
      onDownloadExcel?.();
    } catch (error) {
      toast({
        title: "Erro",
        description: "Não foi possível gerar o Excel",
        variant: "destructive",
      });
    } finally {
      setDownloadingExcel(false);
    }
  };

  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        onClick={handleDownloadExcel}
        disabled={downloadingExcel}
      >
        <FileText className="h-4 w-4 mr-2" />
        {downloadingExcel ? "Gerando..." : "Excel"}
      </Button>
      <Button
        variant="outline"
        onClick={handleDownloadPdf}
        disabled={downloadingPdf}
      >
        <Download className="h-4 w-4 mr-2" />
        {downloadingPdf ? "Gerando..." : "PDF"}
      </Button>
    </div>
  );
};
