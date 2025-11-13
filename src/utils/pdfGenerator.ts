import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Proposal, ProposalItem } from '@/types';
import { supabase } from '@/integrations/supabase/client';

export const generatePDF = async (proposal: Proposal): Promise<void> => {
  console.log('[PDF] Gerando para proposta:', proposal.proposalNumber);
  console.log('[PDF] Status:', proposal.status);
  
  // Buscar nome do aprovador se proposta foi aprovada
  let approverName = proposal.evaluationResponsible || 'A definir';
  
  if (proposal.status === 'approved' && proposal.reviewedBy) {
    try {
      const { data: approver } = await supabase
        .from('profiles')
        .select('name')
        .eq('id', proposal.reviewedBy)
        .single();
      
      if (approver?.name) {
        approverName = approver.name;
        console.log('[PDF] Nome do aprovador:', approverName);
      }
    } catch (error) {
      console.error('[PDF] Erro ao buscar aprovador:', error);
    }
  }
  
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });
  
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 10;
  
  // Desenhar borda externa
  doc.setDrawColor(0, 0, 0);
  doc.setLineWidth(0.5);
  doc.rect(margin, margin, pageWidth - 2 * margin, pageHeight - 2 * margin);
  
  // Cabeçalho - linha 1
  const headerY = margin + 8;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('PC - PROPOSTA COMERCIAL', margin + 3, headerY);
  
  // Logo Ambipar (centro)
  doc.setFontSize(18);
  doc.text('ambipar', pageWidth / 2, headerY, { align: 'center' });
  doc.setFontSize(8);
  doc.text('®', pageWidth / 2 + 15, headerY - 2);
  
  // PO - Planilha Orçamentária (direita)
  doc.setFontSize(9);
  doc.text('PO - PLANILHA ORÇAMENTÁRIA', pageWidth - margin - 3, headerY, { align: 'right' });
  doc.text(`NÚMERO: ${proposal.proposalNumber}`, pageWidth - margin - 3, headerY + 4, { align: 'right' });
  doc.text(`REVISÃO: ${String(proposal.version).padStart(2, '0')}`, pageWidth - margin - 3, headerY + 8, { align: 'right' });
  
  // Linha separadora
  doc.setLineWidth(0.3);
  doc.line(margin, headerY + 12, pageWidth - margin, headerY + 12);
  
  // Tabela de itens
  const tableStartY = headerY + 15;
  
  // Agrupar itens e subitens
  const tableRows: any[] = [];
  let itemCounter = 1;
  
  // IMPORTANTE: Quando um item tem elementos (subitens), o totalCost do item JÁ É
  // a soma dos elementos. Os elementos são mostrados apenas para detalhamento,
  // NÃO são somados novamente no total final.
  proposal.items.forEach((item) => {
    const hasElements = item.elements && item.elements.length > 0;
    
    if (hasElements) {
      // Linha do item principal - usar DADOS DO ITEM, não soma dos subitens
      tableRows.push([
        String(itemCounter).padStart(2, '0'),
        `${item.costItemName} (Detalhamento abaixo)`,
        item.unitOfMeasure,
        item.quantity.toFixed(2),
        `R$ ${item.unitCost.toFixed(2)}`,
        `R$ ${item.totalCost.toFixed(2)}`,
        item.totalCost < 0 // Flag para valores negativos (receita)
      ]);
      
      // Subitens
      item.elements?.forEach((element) => {
        tableRows.push([
          '1.1',
          element.name,
          element.unitOfMeasure,
          String(element.quantity),
          `R$ ${(element.unitCost || 0).toFixed(2)}`,
          `R$ ${(element.totalCost || 0).toFixed(2)}`,
          (element.totalCost || 0) < 0 // Flag para valores negativos (receita)
        ]);
      });
    } else {
      // Item sem subitens
      tableRows.push([
        String(itemCounter).padStart(2, '0'),
        item.costItemName,
        item.unitOfMeasure,
        String(item.quantity),
        `R$ ${(item.unitCost || 0).toFixed(2)}`,
        `R$ ${(item.totalCost || 0).toFixed(2)}`,
        item.totalCost < 0 // Flag para valores negativos (receita)
      ]);
    }
    
    itemCounter++;
  });
  
  // Linha de observações
  tableRows.push([
    { content: `OBSERVAÇÕES DA PROPOSTA - ${proposal.summary || 'Sem observações'}`, colSpan: 6, styles: { fontStyle: 'bold', textColor: [255, 0, 0] } },
    false // Flag para linha de observações
  ]);
  
  autoTable(doc, {
    startY: tableStartY,
    head: [[
      'CÓDIGO',
      'DESCRIÇÃO DO SERVIÇO / PRODUTO',
      'UNIDADE DE MEDIDA',
      'QTD. ESTIMADA MENSAL',
      'PREÇO UNITÁRIO',
      'PREÇO TOTAL ESTIMADO'
    ]],
    body: tableRows.map(row => Array.isArray(row) ? row.slice(0, 6) : [row]), // Remove a coluna flag
    theme: 'grid',
    styles: {
      fontSize: 8,
      cellPadding: 1.5,
      lineColor: [0, 0, 0],
      lineWidth: 0.1
    },
    headStyles: {
      fillColor: [200, 255, 0],
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      halign: 'center',
      fontSize: 7
    },
    columnStyles: {
      0: { cellWidth: 15, halign: 'center' },
      1: { cellWidth: 90 },
      2: { cellWidth: 25, halign: 'center' },
      3: { cellWidth: 30, halign: 'center' },
      4: { cellWidth: 35, halign: 'right' },
      5: { cellWidth: 35, halign: 'right' }
    },
    didParseCell: (data) => {
      const originalRow = tableRows[data.row.index];
      
      // Células com código 1.1 (subitens) devem ter indentação
      if (data.row.index > 0 && data.column.index === 1 && Array.isArray(originalRow) && originalRow[0] === '1.1') {
        data.cell.styles.cellPadding = { left: 10, top: 1.5, right: 1.5, bottom: 1.5 };
      }
      
      // Aplicar cor vermelha para receitas (valores negativos) nas colunas de preço
      if (Array.isArray(originalRow) && originalRow[6] === true && (data.column.index === 4 || data.column.index === 5)) {
        data.cell.styles.textColor = [255, 0, 0]; // Vermelho
        data.cell.styles.fontStyle = 'bold';
      }
    }
  });
  
  // Total - recalcular corretamente (apenas itens principais, elementos já inclusos)
  const correctTotal = proposal.items.reduce((sum, item) => sum + (item.totalCost || 0), 0);
  
  const finalY = (doc as any).lastAutoTable.finalY + 5;
  doc.setFillColor(128, 128, 128);
  doc.rect(margin + 3, finalY, pageWidth - 2 * margin - 6, 8, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('PREÇO TOTAL COM SERVIÇOS (A)', margin + 5, finalY + 5);
  doc.text(`R$          ${correctTotal.toFixed(2)}`, pageWidth - margin - 30, finalY + 5);
  
  // Quadro Resumo
  const summaryY = finalY + 12;
  doc.setFillColor(200, 255, 0);
  doc.rect(margin + 3, summaryY, pageWidth - 2 * margin - 6, 6, 'F');
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(9);
  doc.text('QUADRO RESUMO', margin + 5, summaryY + 4);
  
  // Campos do resumo
  const fields = [
    { label: 'RAZÃO SOCIAL', value: proposal.clientCompanyName || proposal.clientName || '' },
    { label: 'ESCOPO', value: proposal.summary || '' },
    { label: 'ANEXO I - PO (PLANILHA ORÇAMENTÁRIA)', value: '' },
    { 
      label: 'VIGÊNCIA DOS PREÇOS', 
      value: `${new Date(proposal.proposalValidityStart).toLocaleDateString('pt-BR')} A ${new Date(proposal.proposalValidityEnd).toLocaleDateString('pt-BR')}`
    },
    { label: 'PRAZO CONTRATUAL', value: `${proposal.paymentTermsDays} MESES` },
    { 
      label: 'PERÍODO DE MEDIÇÃO', 
      value: `DE 01 a 3${new Date().getDate()}`
    },
    { 
      label: 'CONDIÇÃO DE PAGAMENTO', 
      value: `${proposal.paymentTermsDays} dias`
    },
    { 
      label: 'RESPONSÁVEL ELABORAÇÃO PROPOSTA', 
      value: proposal.status === 'approved'
        ? `${proposal.dimensioningResponsible} - APROVADO POR: ${approverName}`
        : `${proposal.dimensioningResponsible} - ${approverName}`
    },
    { label: 'REAJUSTE CONTRATUAL', value: proposal.contractualAdjustment ? `${proposal.contractualAdjustment.indicator} - RCA` : 'RCA' },
    { 
      label: 'CÓDIGO DE SERVIÇO', 
      value: '7.03 - VARIÇÃO, COLETA, REMOÇÃO, INCINERAÇÃO, TRATAMENTO, RECICLAGEM, SEPARAÇÃO E DESTINAÇÃO FINAL DE LIXO, REJEITOS E OUTROS RESÍDUOS QUAISQUER'
    }
  ];
  
  let fieldY = summaryY + 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  
  fields.forEach((field) => {
    doc.setTextColor(0, 0, 0);
    doc.setFont('helvetica', 'bold');
    doc.text(`${field.label}: `, margin + 5, fieldY);
    doc.setFont('helvetica', 'normal');
    
    const labelWidth = doc.getTextWidth(`${field.label}: `);
    const maxWidth = pageWidth - 2 * margin - 15 - labelWidth;
    const lines = doc.splitTextToSize(field.value, maxWidth);
    doc.text(lines, margin + 5 + labelWidth, fieldY);
    
    fieldY += lines.length * 3.5 + 1;
  });
  
  // Download
  const clientName = proposal.clientCompanyName || proposal.clientName || 'Cliente';
  const fileName = `PC_${proposal.proposalNumber}_${clientName.replace(/\s+/g, '_')}.pdf`;
  doc.save(fileName);
};
