import { format } from "date-fns";

export const generateProposalNumber = (): string => {
  // Get current year in YY format
  const currentYear = format(new Date(), "yy");
  
  // Get stored counter or start with 1
  const stored = localStorage.getItem('proposalCounter');
  const counter = stored ? parseInt(stored) + 1 : 1;
  
  // Store updated counter
  localStorage.setItem('proposalCounter', counter.toString());
  
  // Format as XXXX.YY
  const formattedNumber = counter.toString().padStart(4, '0');
  return `${formattedNumber}.${currentYear}`;
};

export const contractualAdjustmentIndicators = [
  { value: 'IGP-M', label: 'IGP-M (Índice Geral de Preços do Mercado)' },
  { value: 'IPCA', label: 'IPCA (Índice Nacional de Preços ao Consumidor Amplo)' },
  { value: 'INCC', label: 'INCC (Índice Nacional de Custo da Construção)' },
  { value: 'IGPM-FGV', label: 'IGP-M/FGV' },
  { value: 'custom', label: 'Percentual Customizado' },
];

export const monthOptions = [
  { value: '01', label: 'Janeiro' },
  { value: '02', label: 'Fevereiro' },
  { value: '03', label: 'Março' },
  { value: '04', label: 'Abril' },
  { value: '05', label: 'Maio' },
  { value: '06', label: 'Junho' },
  { value: '07', label: 'Julho' },
  { value: '08', label: 'Agosto' },
  { value: '09', label: 'Setembro' },
  { value: '10', label: 'Outubro' },
  { value: '11', label: 'Novembro' },
  { value: '12', label: 'Dezembro' },
];