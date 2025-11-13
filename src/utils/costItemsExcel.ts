import * as XLSX from 'xlsx';
import { CostItem, UnitOfMeasure } from '@/types';

const VALID_UNITS: UnitOfMeasure[] = ['UN', 'LS', 'SY', 'LF', 'TON', 'M', 'M2', 'M3', 'KG', 'HR'];

const isValidUnit = (unit: string): unit is UnitOfMeasure => {
  return VALID_UNITS.includes(unit as UnitOfMeasure);
};

export const exportCostItemsToExcel = (costItems: CostItem[]) => {
  // Preparar dados para exportação
  const data = costItems.map(item => ({
    'ID': item.id,
    'Nome': item.name,
    'Custo Unitário': item.unitCost,
    'Unidade de Medida': item.unitOfMeasure,
    'Categoria': item.category,
    'Tags': item.tags.join(', '),
    'Última Atualização': new Date(item.lastUpdated).toLocaleDateString('pt-BR'),
    'Atualizado Por': item.updatedBy
  }));

  // Criar workbook e worksheet
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(data);

  // Ajustar largura das colunas
  const colWidths = [
    { wch: 15 }, // ID
    { wch: 30 }, // Nome
    { wch: 15 }, // Custo Unitário
    { wch: 20 }, // Unidade de Medida
    { wch: 20 }, // Categoria
    { wch: 30 }, // Tags
    { wch: 20 }, // Última Atualização
    { wch: 20 }, // Atualizado Por
  ];
  ws['!cols'] = colWidths;

  XLSX.utils.book_append_sheet(wb, ws, 'Itens de Custo');

  // Exportar arquivo
  const fileName = `base-custos-${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, fileName);
};

export const importCostItemsFromExcel = (file: File): Promise<Omit<CostItem, 'id' | 'lastUpdated' | 'updatedBy'>[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        
        console.log('Workbook lido:', workbook.SheetNames);
        
        // Pegar a primeira planilha
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Converter para JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];
        
        console.log('Dados do Excel:', jsonData);
        
        // Mapear para o formato CostItem
        const costItems = jsonData.map(row => {
          const unitStr = String(row['Unidade de Medida'] || 'UND').trim().toUpperCase();
          const unitOfMeasure: UnitOfMeasure = unitStr as UnitOfMeasure;
          
          const item = {
            name: String(row['Nome'] || ''),
            unitCost: parseFloat(String(row['Custo Unitário']).replace(',', '.')) || 0,
            unitOfMeasure,
            category: String(row['Categoria'] || ''),
            tags: row['Tags'] ? String(row['Tags']).split(',').map((t: string) => t.trim()) : []
          };
          console.log('Item mapeado:', item);
          return item;
        });

        console.log('Total de itens para importar:', costItems.length);
        resolve(costItems);
      } catch (error) {
        console.error('Erro ao processar Excel:', error);
        reject(error);
      }
    };

    reader.onerror = () => {
      console.error('Erro ao ler arquivo');
      reject(new Error('Erro ao ler arquivo'));
    };

    reader.readAsArrayBuffer(file);
  });
};
