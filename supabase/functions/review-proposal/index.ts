import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Cliente para autenticação
    const supabaseAuth = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    );

    // Cliente com service role para operações administrativas
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const { data: { user }, error: authError } = await supabaseAuth.auth.getUser();
    if (authError || !user) {
      console.error('Erro de autenticação:', authError);
      return new Response(JSON.stringify({ error: 'Não autenticado' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verificar se é analista ou gerente
    const { data: userRole } = await supabaseAuth
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .in('role', ['analista', 'gerente'])
      .single();

    if (!userRole) {
      console.error('Usuário sem permissão:', user.id);
      return new Response(JSON.stringify({ error: 'Sem permissão para revisar propostas' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { 
      proposalId, 
      action, // 'approve' | 'reject'
      itemsReview, // Array de { itemId, approved, rejectionReason?, elementsReview? }
      rejectionReason 
    } = await req.json();

    console.log('Revisando proposta:', proposalId, 'ação:', action, 'por:', user.id);

    // Buscar proposta
    const { data: proposal, error: proposalError } = await supabase
      .from('proposals')
      .select('*, proposal_items(*)')
      .eq('id', proposalId)
      .single();

    if (proposalError || !proposal) {
      console.error('Proposta não encontrada:', proposalError);
      return new Response(JSON.stringify({ error: 'Proposta não encontrada' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Atualizar itens individuais se fornecido
    if (itemsReview && itemsReview.length > 0) {
      console.log('Atualizando', itemsReview.length, 'itens');
      
      for (const itemReview of itemsReview) {
        const { error: itemError } = await supabase
          .from('proposal_items')
          .update({
            approved: itemReview.approved,
            rejection_reason: itemReview.rejectionReason,
            reviewed_by: user.id,
            reviewed_at: new Date().toISOString(),
          })
          .eq('id', itemReview.itemId);

        if (itemError) {
          console.error('Erro ao atualizar item:', itemError);
        }

        // Atualizar elementos se fornecido
        if (itemReview.elementsReview && itemReview.elementsReview.length > 0) {
          for (const elementReview of itemReview.elementsReview) {
            const { error: elementError } = await supabase
              .from('proposal_item_elements')
              .update({
                approved: elementReview.approved,
                rejection_reason: elementReview.rejectionReason,
              })
              .eq('id', elementReview.elementId);

            if (elementError) {
              console.error('Erro ao atualizar elemento:', elementError);
            }
          }
        }
      }
    }

    // Determinar status final
    let finalStatus = 'pending_review';
    if (action === 'approve') {
      finalStatus = 'approved';
    } else if (action === 'reject') {
      finalStatus = 'rejected';
    }

    console.log('Status final:', finalStatus);

    // Atualizar proposta
    const { error: updateError } = await supabase
      .from('proposals')
      .update({
        status: finalStatus,
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
        rejection_reason: action === 'reject' ? rejectionReason : null,
      })
      .eq('id', proposalId);

    if (updateError) {
      console.error('Erro ao atualizar proposta:', updateError);
      throw updateError;
    }

    // Buscar informações do revisor
    const { data: reviewerProfile } = await supabase
      .from('profiles')
      .select('name')
      .eq('id', user.id)
      .single();

    // Notificar o criador da proposta
    const { error: notifError } = await supabase.from('notifications').insert({
      user_id: proposal.created_by,
      proposal_id: proposalId,
      type: action === 'approve' ? 'proposal_approved' : 'proposal_rejected',
      title: action === 'approve' ? 'Proposta Aprovada' : 'Proposta Rejeitada',
      message: `Sua proposta ${proposal.proposal_number} foi ${action === 'approve' ? 'aprovada' : 'rejeitada'} por ${reviewerProfile?.name || 'revisor'}${action === 'reject' && rejectionReason ? `: ${rejectionReason}` : ''}`,
    });

    if (notifError) {
      console.error('Erro ao criar notificação:', notifError);
    } else {
      console.log('Notificação criada para o vendedor');
    }

    return new Response(JSON.stringify({ success: true, status: finalStatus }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Erro ao revisar proposta:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
