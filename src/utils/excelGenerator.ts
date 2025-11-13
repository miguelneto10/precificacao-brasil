
import * as XLSX from 'xlsx';
import { Proposal } from '@/types';

export const generateExcel = async (proposal: Proposal): Promise<void> => {
  try {
    console.log('[Excel] Gerando para proposta:', proposal.proposalNumber);
    console.log('[Excel] Items:', proposal.items?.length || 0);
    
    // Validar dados obrigatórios
    if (!proposal.clientCompanyName) {
      throw new Error('Nome do cliente é obrigatório');
    }
    
    if (!Array.isArray(proposal.items)) {
      throw new Error('Lista de itens inválida');
    }
    
    const workbook = XLSX.utils.book_new();
  
  // Preparar dados da proposta
  const proposalData = [
    ['PROPOSTA COMERCIAL'],
    [''],
    ['Cliente:', proposal.clientCompanyName],
    ['Proposta Nº:', proposal.proposalNumber],
    ['Data:', new Date(proposal.proposalValidityStart).toLocaleDateString('pt-BR')],
    ['Validade:', new Date(proposal.proposalValidityEnd).toLocaleDateString('pt-BR')],
    [''],
    ['Resumo:', proposal.summary],
    [''],
    []
  ];

  // Cabeçalho da tabela de itens
  const itemsHeader = [
    'Item',
    'Código',
    'Descrição',
    'Unidade',
    'Quantidade',
    'Preço Unitário',
    'Preço Total'
  ];

  // Dados dos itens com subitens
  const itemsData: any[] = [];
  
  // IMPORTANTE: Quando um item tem elementos (subitens), o totalCost do item JÁ É
  // a soma dos elementos. Os elementos são mostrados apenas para detalhamento,
  // NÃO são somados novamente no total final. O total usa apenas proposal.totalValue.
  proposal.items.forEach((item, index) => {
    const hasElements = item.elements && item.elements.length > 0;
    
    if (hasElements) {
      // Linha do item principal - usar DADOS DO ITEM, não soma dos subitens
      itemsData.push([
        index + 1,
        item.code || '',
        `${item.costItemName} (Detalhamento abaixo)`,
        item.unitOfMeasure,
        item.quantity,      // ← Quantidade REAL do item
        item.unitCost,      // ← Custo unitário REAL do item
        item.totalCost      // ← Total REAL do item
      ]);
      
      // Subitens
      item.elements?.forEach((element) => {
        itemsData.push([
          '',
          '',
          `  └─ ${element.name}`,
          element.unitOfMeasure,
          element.quantity,
          element.unitCost || 0,
          element.totalCost || 0
        ]);
      });
    } else {
      // Item sem subitens
      itemsData.push([
        index + 1,
        item.code || '',
        item.costItemName,
        item.unitOfMeasure,
        item.quantity,
        item.unitCost,
        item.totalCost
      ]);
    }
  });

  // Calcular total correto (apenas itens principais, elementos já estão incluídos)
  const correctTotal = proposal.items.reduce((sum, item) => sum + (item.totalCost || 0), 0);
  
  // Linha de total
  const totalRow = [
    '',
    '',
    '',
    '',
    '',
    'TOTAL:',
    correctTotal
  ];

  // Combinar todos os dados
  const allData = [
    ...proposalData,
    itemsHeader,
    ...itemsData,
    totalRow,
    [],
    ['Condições de Pagamento:', `${proposal.paymentTermsDays} dias`],
    [],
    ['Observações:'],
    ['• Proposta válida por ' + proposal.proposalValidityDays + ' dias'],
    ['• Preços sujeitos a alteração sem aviso prévio']
  ];

  // Criar planilha
  const worksheet = XLSX.utils.aoa_to_sheet(allData);
  
  // Ajustar largura das colunas
  const columnWidths = [
    { wch: 8 },  // Item
    { wch: 12 }, // Código
    { wch: 30 }, // Descrição
    { wch: 10 }, // Unidade
    { wch: 12 }, // Quantidade
    { wch: 15 }, // Preço Unitário
    { wch: 15 }  // Preço Total
  ];
  worksheet['!cols'] = columnWidths;

  // Aplicar formatação vermelha para valores negativos (receitas)
  const startRow = proposalData.length + 1; // +1 para o cabeçalho
  itemsData.forEach((row, idx) => {
    const rowNum = startRow + idx + 1; // +1 porque XLSX é 1-indexed
    const unitCostCell = XLSX.utils.encode_cell({ r: rowNum, c: 5 }); // Coluna F (Preço Unitário)
    const totalCostCell = XLSX.utils.encode_cell({ r: rowNum, c: 6 }); // Coluna G (Preço Total)
    
    // Se o valor total for negativo, aplicar cor vermelha
    if (row[6] < 0) {
      if (!worksheet[unitCostCell]) worksheet[unitCostCell] = { t: 'n', v: row[5] };
      if (!worksheet[totalCostCell]) worksheet[totalCostCell] = { t: 'n', v: row[6] };
      
      worksheet[unitCostCell].s = { font: { color: { rgb: "FF0000" } } };
      worksheet[totalCostCell].s = { font: { color: { rgb: "FF0000" } } };
    }
  });

  // Adicionar planilha ao workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Proposta');

  // Gerar e fazer download do arquivo
  const clientName = (proposal.clientCompanyName || 'Cliente').replace(/\s+/g, '_');
  const fileName = `Proposta_${proposal.proposalNumber}_${clientName}.xlsx`;
  XLSX.writeFile(workbook, fileName);
  
  console.log('[Excel] Arquivo gerado com sucesso:', fileName);
  } catch (error) {
    console.error('[Excel] Erro ao gerar Excel:', error);
    throw new Error(`Falha ao gerar Excel: ${error instanceof Error ? error.message : 'Erro desconhecido'}`);
  }
};
