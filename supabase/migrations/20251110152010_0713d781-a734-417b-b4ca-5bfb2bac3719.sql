-- Adicionar policies de DELETE para propostas
CREATE POLICY "Criador pode deletar próprias propostas"
ON public.proposals
FOR DELETE
USING (auth.uid() = created_by);

CREATE POLICY "Gerentes podem deletar qualquer proposta"
ON public.proposals
FOR DELETE
USING (has_role(auth.uid(), 'gerente'::app_role));

-- Adicionar policy para permitir edição de propostas rejeitadas
CREATE POLICY "Criador pode editar propostas rejeitadas"
ON public.proposals
FOR UPDATE
USING (
  auth.uid() = created_by 
  AND status = 'rejected'::proposal_status
)
WITH CHECK (
  auth.uid() = created_by 
  AND status = 'draft'::proposal_status
);