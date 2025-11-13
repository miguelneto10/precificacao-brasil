-- Adicionar política para gerentes poderem criar propostas
CREATE POLICY "Gerentes podem criar propostas"
ON public.proposals
FOR INSERT
TO authenticated
WITH CHECK (
  has_role(auth.uid(), 'gerente'::app_role) 
  AND (auth.uid() = created_by)
);

-- Adicionar política para analistas poderem criar propostas
CREATE POLICY "Analistas podem criar propostas"
ON public.proposals
FOR INSERT
TO authenticated
WITH CHECK (
  has_role(auth.uid(), 'analista'::app_role) 
  AND (auth.uid() = created_by)
);

-- Atualizar política de inserção para proposal_items - permitir gerentes e analistas
DROP POLICY IF EXISTS "Inserir itens em propostas autorizadas" ON public.proposal_items;

CREATE POLICY "Inserir itens em propostas autorizadas"
ON public.proposal_items
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM proposals
    WHERE proposals.id = proposal_items.proposal_id
    AND (
      (auth.uid() = proposals.created_by AND proposals.status = 'draft'::proposal_status)
      OR has_role(auth.uid(), 'gerente'::app_role)
      OR has_role(auth.uid(), 'analista'::app_role)
    )
  )
);

-- Atualizar política de inserção para proposal_item_elements - permitir gerentes e analistas
DROP POLICY IF EXISTS "Inserir elementos em itens autorizados" ON public.proposal_item_elements;

CREATE POLICY "Inserir elementos em itens autorizados"
ON public.proposal_item_elements
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM proposal_items pi
    JOIN proposals p ON p.id = pi.proposal_id
    WHERE pi.id = proposal_item_elements.proposal_item_id
    AND (
      (auth.uid() = p.created_by AND p.status = 'draft'::proposal_status)
      OR has_role(auth.uid(), 'gerente'::app_role)
      OR has_role(auth.uid(), 'analista'::app_role)
    )
  )
);