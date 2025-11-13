-- FASE 1: Corrigir Problema de Won/Lost

-- Remover policy problemática que causa erro de múltiplas linhas
DROP POLICY IF EXISTS "Analistas/Gerentes podem revisar e finalizar propostas" ON public.proposals;

-- Policy A: Analistas/Gerentes podem atualizar propostas em revisão
CREATE POLICY "Analistas/Gerentes podem atualizar propostas em revisão"
ON public.proposals
FOR UPDATE
USING (
  (has_role(auth.uid(), 'analista'::app_role) OR has_role(auth.uid(), 'gerente'::app_role))
  AND status IN ('pending_review', 'in_review')
)
WITH CHECK (
  (has_role(auth.uid(), 'analista'::app_role) OR has_role(auth.uid(), 'gerente'::app_role))
  AND status IN ('pending_review', 'in_review', 'approved', 'rejected')
);

-- Policy B: Criadores, Analistas e Gerentes podem marcar propostas aprovadas como won/lost
CREATE POLICY "Marcar propostas aprovadas como won/lost"
ON public.proposals
FOR UPDATE
USING (
  (auth.uid() = created_by OR has_role(auth.uid(), 'analista'::app_role) OR has_role(auth.uid(), 'gerente'::app_role))
  AND status = 'approved'
)
WITH CHECK (
  (auth.uid() = created_by OR has_role(auth.uid(), 'analista'::app_role) OR has_role(auth.uid(), 'gerente'::app_role))
  AND status IN ('won', 'lost')
);

-- FASE 2: Corrigir Cadastro de Usuários

-- Modificar trigger handle_new_user para NÃO criar role padrão
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Criar apenas o perfil, sem atribuir role
  INSERT INTO public.profiles (id, name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'Usuário'),
    NEW.email
  );
  
  RETURN NEW;
END;
$$;