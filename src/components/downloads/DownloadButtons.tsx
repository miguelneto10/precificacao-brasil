
import { Download, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Proposal } from '@/types';
import { generatePDF } from '@/utils/pdfGenerator';
import { generateExcel } from '@/utils/excelGenerator';

interface DownloadButtonsProps {
  proposal: Proposal;
  onDownloadPdf?: () => void;
  onDownloadExcel?: () => void;
}

export const DownloadButtons = ({ proposal, onDownloadPdf, onDownloadExcel }: DownloadButtonsProps) => {
  const handlePdfDownload = async () => {
    try {
      await generatePDF(proposal);
      onDownloadPdf?.();
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
    }
  };

  const handleExcelDownload = async () => {
    try {
      await generateExcel(proposal);
      onDownloadExcel?.();
    } catch (error) {
      console.error('Erro ao gerar Excel:', error);
    }
  };

  return (
    <div className="flex gap-2">
      <Button variant="outline" onClick={handlePdfDownload} className="flex items-center gap-2">
        <FileText className="h-4 w-4" />
        Download PDF
      </Button>
      <Button variant="outline" onClick={handleExcelDownload} className="flex items-center gap-2">
        <Download className="h-4 w-4" />
        Download Excel
      </Button>
    </div>
  );
};
