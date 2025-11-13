-- Remover política antiga que não permite aprovar/rejeitar
DROP POLICY IF EXISTS "Analistas/Gerentes podem revisar propostas" ON public.proposals;

-- Criar nova política que permite analistas/gerentes revisarem E finalizarem propostas
CREATE POLICY "Analistas/Gerentes podem revisar e finalizar propostas"
ON public.proposals
FOR UPDATE
TO authenticated
USING (
  (has_role(auth.uid(), 'analista') OR has_role(auth.uid(), 'gerente'))
  AND (
    -- Podem atualizar propostas em revisão
    status IN ('pending_review', 'in_review') OR
    -- Podem atualizar para aprovar/rejeitar se estavam em revisão antes
    (SELECT status FROM public.proposals WHERE id = proposals.id) IN ('pending_review', 'in_review')
  )
)
WITH CHECK (
  (has_role(auth.uid(), 'analista') OR has_role(auth.uid(), 'gerente'))
  AND status IN ('pending_review', 'in_review', 'approved', 'rejected')
);