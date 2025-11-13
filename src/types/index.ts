
export type UserRole = 'vendedor' | 'analista' | 'gerente' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface Proposal {
  id: string;
  proposalNumber: string;
  clientCompanyName: string;
  status: ProposalStatus;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  version: number;
  totalValue: number;
  expectedDeliveryDate: string;
  proposalValidityDays: number;
  proposalValidityStart: string;
  proposalValidityEnd: string;
  paymentTermsDays: number;
  dimensioningResponsible: string;
  evaluationResponsible?: string;
  contractualAdjustment: {
    indicator: string;
    percentage?: number;
    baseMonth: string;
  };
  serviceLocation: {
    address: string;
    coordinates: {
      lat: number;
      lng: number;
    };
  };
  summary: string;
  items: ProposalItem[];
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  // Legacy field for backward compatibility
  clientName?: string;
  paymentTerms?: string;
}

export type ProposalStatus = 
  | 'draft' 
  | 'pending_review' 
  | 'in_review' 
  | 'approved' 
  | 'rejected'
  | 'sent'
  | 'won'
  | 'lost';

export interface ProposalItem {
  id: string;
  costItemId: string;
  costItemName: string;
  quantity: number;
  hours?: number;
  km?: number;
  unitCost: number;
  totalCost: number;
  category: string;
  unitOfMeasure: UnitOfMeasure;
  directCost?: number;
  materialCost?: number;
  laborCost?: number;
  equipmentCost?: number;
  markup?: number;
  elements?: ItemElement[];
  code?: string;
  description?: string;
  approved?: boolean;
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface ItemElement {
  id: string;
  name: string;
  quantity: number;
  unitCost: number;
  totalCost: number;
  type: 'material' | 'labor' | 'equipment' | 'other';
  unitOfMeasure: UnitOfMeasure;
  approved?: boolean;
  rejectionReason?: string;
}

export type UnitOfMeasure = 
  | 'M' | 'CM' | 'MM' | 'KM' | 'KG' | 'G' | 'T' 
  | 'MIN' | 'H' | 'D' | 'SEM' | 'QUINZENAL' | 'MÊS' | 'ANO'
  | 'VB' | 'VIAGEM' | 'UND' | 'ACIONAMENTO' | 'EVENTO'
  | 'CAÇAMBA 5M³' | 'BOMBONA 200L' | 'CONTENTOR 240L' 
  | 'BOMBONA 100L' | 'BOMBONA 50L' | 'CONTAINER DE 1,2M³' 
  | 'CAÇAMBA ROLL ON' | 'M²' | 'KM²' | 'HA' | 'M³' | 'L' 
  | 'CJ' | 'PC' | 'PAR' | 'M.L' | 'UND/MÊS'
  // Legacy units
  | 'UN' | 'LS' | 'SY' | 'LF' | 'TON' | 'M2' | 'M3' | 'HR';

export interface CostItem {
  id: string;
  name: string;
  unitCost: number;
  unitOfMeasure: UnitOfMeasure;
  category: string;
  tags: string[];
  lastUpdated: string;
  updatedBy: string;
}

export interface DashboardStats {
  pendingProposals: number;
  recentConversions: {
    clientName: string;
    value: number;
    date: string;
  }[];
  totalInAnalysis: number;
  proposalsByStatus: {
    status: ProposalStatus;
    count: number;
  }[];
}

export interface ReviewAction {
  itemId: string;
  action: 'approve' | 'reject';
  reason?: string;
  reviewer: string;
  timestamp: string;
}

export interface NotificationData {
  id: string;
  type: 'proposal_submitted' | 'proposal_reviewed' | 'proposal_approved' | 'proposal_rejected';
  title: string;
  message: string;
  proposalId: string;
  userId: string;
  read: boolean;
  createdAt: string;
}
