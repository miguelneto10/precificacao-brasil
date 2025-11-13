import { supabase } from "@/integrations/supabase/client";
import { Proposal, ProposalItem } from "@/types";
import { format } from "date-fns";

export const proposalService = {
  // Criar proposta
  async createProposal(data: any): Promise<Proposal> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Usuário não autenticado');

    // Usar a função do banco de dados para gerar número único atomicamente
    // Tentar até 3 vezes em caso de erro de concorrência
    let attempts = 0;
    let proposalNumber: string | null = null;

    while (attempts < 3 && !proposalNumber) {
      const { data, error } = await supabase.rpc('get_next_proposal_number');
      
      if (!error && data) {
        proposalNumber = data;
        console.log('[proposalService] Número gerado:', proposalNumber);
      } else if (error) {
        console.error(`Tentativa ${attempts + 1} de gerar número falhou:`, error);
        attempts++;
        if (attempts >= 3) {
          throw new Error('Não foi possível gerar número único da proposta após 3 tentativas');
        }
        // Aguardar um pouco antes de tentar novamente (backoff exponencial)
        await new Promise(resolve => setTimeout(resolve, 100 * attempts));
      }
    }

    // Calcular datas de vigência
    const validityStart = new Date();
    const validityEnd = new Date();
    validityEnd.setDate(validityEnd.getDate() + (data.proposalValidityDays || 30));

    const { data: proposal, error } = await supabase
      .from('proposals')
      .insert({
        created_by: user.id,
        proposal_number: proposalNumber,
        client_company_name: data.clientCompanyName,
        status: data.status || 'draft',
        total_value: data.totalValue || 0,
        expected_delivery_date: data.expectedDeliveryDate,
        proposal_validity_days: data.proposalValidityDays || 30,
        proposal_validity_start: data.proposalValidityStart || validityStart.toISOString().split('T')[0],
        proposal_validity_end: data.proposalValidityEnd || validityEnd.toISOString().split('T')[0],
        payment_terms_days: data.paymentTermsDays || 30,
        dimensioning_responsible: data.dimensioningResponsible || 'A definir',
        evaluation_responsible: data.evaluationResponsible || null,
        contractual_adjustment_indicator: data.contractualAdjustment?.indicator || 'IGP-M',
        contractual_adjustment_percentage: data.contractualAdjustment?.percentage || 100,
        contractual_adjustment_base_month: data.contractualAdjustment?.baseMonth || format(new Date(), 'yyyy-MM'),
        service_location_address: data.serviceLocation?.address || 'A definir',
        service_location_lat: data.serviceLocation?.coordinates?.lat || null,
        service_location_lng: data.serviceLocation?.coordinates?.lng || null,
        summary: data.summary,
      })
      .select()
      .single();

    if (error) throw error;

    // Inserir itens
    if (data.items && data.items.length > 0) {
      const itemsData = data.items.map((item: ProposalItem) => ({
        proposal_id: proposal.id,
        cost_item_id: item.costItemId,
        cost_item_name: item.costItemName,
        quantity: item.quantity,
        hours: item.hours,
        km: item.km,
        unit_cost: item.unitCost,
        total_cost: item.totalCost,
        category: item.category,
        unit_of_measure: item.unitOfMeasure,
        direct_cost: item.directCost,
        material_cost: item.materialCost,
        labor_cost: item.laborCost,
        equipment_cost: item.equipmentCost,
        markup: item.markup,
        code: item.code,
        description: item.description,
      }));

      const { data: insertedItems, error: itemsError } = await supabase
        .from('proposal_items')
        .insert(itemsData)
        .select();

      if (itemsError) throw itemsError;

      // Inserir elementos para cada item
      for (let i = 0; i < data.items.length; i++) {
        const item = data.items[i];
        if (item.elements && item.elements.length > 0) {
          const elementsData = item.elements.map((element: any) => ({
            proposal_item_id: insertedItems[i].id,
            name: element.name,
            quantity: element.quantity,
            unit_cost: element.unitCost,
            total_cost: element.totalCost,
            type: element.type,
            unit_of_measure: element.unitOfMeasure,
          }));

          await supabase.from('proposal_item_elements').insert(elementsData);
        }
      }
    }

    return this.getProposal(proposal.id);
  },

  // Buscar proposta por ID
  async getProposal(id: string): Promise<Proposal> {
    const { data, error } = await supabase
      .from('proposals')
      .select(`
        *,
        proposal_items(
          *,
          proposal_item_elements(*)
        )
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    return this.mapToProposal(data);
  },

  // Buscar todas as propostas (para listagem)
  async getProposals(): Promise<Proposal[]> {
    console.log('[proposalService] Iniciando busca de propostas...');
    
    const { data, error } = await supabase
      .from('proposals')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[proposalService] Erro ao buscar propostas:', error);
      throw error;
    }
    
    console.log('[proposalService] Propostas encontradas:', data?.length || 0);
    
    return data?.map(this.mapToProposalSimple) || [];
  },

  // Buscar propostas aguardando revisão
  async getProposalsForReview(): Promise<Proposal[]> {
    const { data, error } = await supabase
      .from('proposals')
      .select(`
        *,
        proposal_items(
          *,
          proposal_item_elements(*)
        )
      `)
      .eq('status', 'pending_review')
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data.map(this.mapToProposal);
  },

  // Enviar para revisão
  async submitForReview(proposalId: string): Promise<void> {
    const { data, error } = await supabase.functions.invoke('submit-proposal-for-review', {
      body: { proposalId },
    });

    if (error) throw error;
    if (data?.error) throw new Error(data.error);
  },

  // Revisar proposta
  async reviewProposal(
    proposalId: string,
    action: 'approve' | 'reject',
    itemsReview?: any[],
    rejectionReason?: string
  ): Promise<void> {
    const { data, error } = await supabase.functions.invoke('review-proposal', {
      body: { proposalId, action, itemsReview, rejectionReason },
    });

    if (error) throw error;
    if (data?.error) throw new Error(data.error);
  },

  // Atualizar status da proposta (won/lost)
  async updateProposalStatus(proposalId: string, status: 'won' | 'lost'): Promise<void> {
    const { error } = await supabase
      .from('proposals')
      .update({ status })
      .eq('id', proposalId);

    if (error) throw error;
  },

  // Mapear dados simplificados para listagem (sem itens)
  mapToProposalSimple(data: any): Proposal {
    return {
      id: data.id,
      proposalNumber: data.proposal_number,
      clientCompanyName: data.client_company_name,
      status: data.status,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      createdBy: data.created_by,
      version: data.version,
      totalValue: parseFloat(data.total_value),
      expectedDeliveryDate: data.expected_delivery_date,
      proposalValidityDays: data.proposal_validity_days,
      proposalValidityStart: data.proposal_validity_start,
      proposalValidityEnd: data.proposal_validity_end,
      paymentTermsDays: data.payment_terms_days,
      dimensioningResponsible: data.dimensioning_responsible,
      evaluationResponsible: data.evaluation_responsible,
      contractualAdjustment: {
        indicator: data.contractual_adjustment_indicator,
        percentage: data.contractual_adjustment_percentage,
        baseMonth: data.contractual_adjustment_base_month,
      },
      serviceLocation: {
        address: data.service_location_address,
        coordinates: {
          lat: data.service_location_lat,
          lng: data.service_location_lng,
        },
      },
      summary: data.summary,
      items: [], // Lista vazia para listagem
      reviewedBy: data.reviewed_by,
      reviewedAt: data.reviewed_at,
      rejectionReason: data.rejection_reason,
      clientName: data.client_name,
      paymentTerms: data.payment_terms,
    };
  },

  // Mapear dados completos do banco para tipo Proposal (com itens)
  mapToProposal(data: any): Proposal {
    return {
      id: data.id,
      proposalNumber: data.proposal_number,
      clientCompanyName: data.client_company_name,
      status: data.status,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      createdBy: data.created_by,
      version: data.version,
      totalValue: parseFloat(data.total_value),
      expectedDeliveryDate: data.expected_delivery_date,
      proposalValidityDays: data.proposal_validity_days,
      proposalValidityStart: data.proposal_validity_start,
      proposalValidityEnd: data.proposal_validity_end,
      paymentTermsDays: data.payment_terms_days,
      dimensioningResponsible: data.dimensioning_responsible,
      evaluationResponsible: data.evaluation_responsible,
      contractualAdjustment: {
        indicator: data.contractual_adjustment_indicator,
        percentage: data.contractual_adjustment_percentage,
        baseMonth: data.contractual_adjustment_base_month,
      },
      serviceLocation: {
        address: data.service_location_address,
        coordinates: {
          lat: data.service_location_lat,
          lng: data.service_location_lng,
        },
      },
      summary: data.summary,
      items: Array.isArray(data.proposal_items) 
        ? data.proposal_items.map((item: any) => ({
            id: item.id,
            costItemId: item.cost_item_id,
            costItemName: item.cost_item_name,
            quantity: parseFloat(item.quantity),
            hours: item.hours ? parseFloat(item.hours) : undefined,
            km: item.km ? parseFloat(item.km) : undefined,
            unitCost: parseFloat(item.unit_cost),
            totalCost: parseFloat(item.total_cost),
            category: item.category,
            unitOfMeasure: item.unit_of_measure,
            directCost: item.direct_cost ? parseFloat(item.direct_cost) : undefined,
            materialCost: item.material_cost ? parseFloat(item.material_cost) : undefined,
            laborCost: item.labor_cost ? parseFloat(item.labor_cost) : undefined,
            equipmentCost: item.equipment_cost ? parseFloat(item.equipment_cost) : undefined,
            markup: item.markup ? parseFloat(item.markup) : undefined,
            code: item.code,
            description: item.description,
            approved: item.approved,
            rejectionReason: item.rejection_reason,
            reviewedBy: item.reviewed_by,
            reviewedAt: item.reviewed_at,
            elements: Array.isArray(item.proposal_item_elements)
              ? item.proposal_item_elements.map((element: any) => ({
                  id: element.id,
                  name: element.name,
                  quantity: parseFloat(element.quantity),
                  unitCost: parseFloat(element.unit_cost),
                  totalCost: parseFloat(element.total_cost),
                  type: element.type,
                  unitOfMeasure: element.unit_of_measure,
                  approved: element.approved,
                  rejectionReason: element.rejection_reason,
                }))
              : [],
          }))
        : [],
      reviewedBy: data.reviewed_by,
      reviewedAt: data.reviewed_at,
      rejectionReason: data.rejection_reason,
      clientName: data.client_name,
      paymentTerms: data.payment_terms,
    };
  },
};
