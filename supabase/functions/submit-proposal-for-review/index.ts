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
    // Usar service role para operações administrativas que requerem bypass de RLS
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      console.error('Erro de autenticação:', authError);
      return new Response(JSON.stringify({ error: 'Não autenticado' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { proposalId } = await req.json();
    console.log('Enviando proposta para revisão:', proposalId, 'usuário:', user.id);

    // Verificar se proposta existe e pertence ao usuário
    const { data: proposal, error: proposalError } = await supabase
      .from('proposals')
      .select('*, proposal_items(*)')
      .eq('id', proposalId)
      .eq('created_by', user.id)
      .single();

    if (proposalError || !proposal) {
      console.error('Proposta não encontrada:', proposalError);
      return new Response(JSON.stringify({ error: 'Proposta não encontrada' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Validar que há pelo menos um item
    if (!proposal.proposal_items || proposal.proposal_items.length === 0) {
      return new Response(JSON.stringify({ error: 'Proposta deve ter pelo menos um item' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Atualizar status para pending_review
    console.log('Tentando atualizar status para pending_review...');
    const { data: updatedData, error: updateError } = await supabase
      .from('proposals')
      .update({ status: 'pending_review' })
      .eq('id', proposalId)
      .select()
      .single();

    if (updateError) {
      console.error('Erro ao atualizar status:', updateError);
      throw updateError;
    }

    console.log('Status atualizado com sucesso:', updatedData);

    // Buscar analistas e gerentes para notificar
    const { data: reviewers, error: reviewersError } = await supabase
      .from('user_roles')
      .select('user_id')
      .in('role', ['analista', 'gerente']);

    if (reviewersError) {
      console.error('Erro ao buscar revisores:', reviewersError);
    }

    console.log('Revisores encontrados:', reviewers?.length || 0);

    // Criar notificações
    if (reviewers && reviewers.length > 0) {
      const notifications = reviewers.map(reviewer => ({
        user_id: reviewer.user_id,
        proposal_id: proposalId,
        type: 'proposal_submitted',
        title: 'Nova Proposta para Revisão',
        message: `Proposta ${proposal.proposal_number} de ${proposal.client_company_name} aguarda sua revisão`,
      }));

      const { error: notifError } = await supabase.from('notifications').insert(notifications);
      if (notifError) {
        console.error('Erro ao criar notificações:', notifError);
      } else {
        console.log('Notificações criadas:', notifications.length);
      }
    }

    return new Response(JSON.stringify({ success: true, proposalId }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Erro ao enviar proposta:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
