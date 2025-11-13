-- Adicionar política RLS específica para permitir ao criador enviar proposta para revisão
CREATE POLICY "Criador pode enviar proposta para revisão"
ON public.proposals
FOR UPDATE
TO authenticated
USING (
  auth.uid() = created_by 
  AND status = 'draft'::proposal_status
)
WITH CHECK (
  auth.uid() = created_by 
  AND status = 'pending_review'::proposal_status
);