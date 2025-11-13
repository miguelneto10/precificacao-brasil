-- Adicionar coluna is_active na tabela profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true NOT NULL;

-- Adicionar comentário
COMMENT ON COLUMN public.profiles.is_active IS 'Indica se o usuário está ativo ou bloqueado';

-- Criar índice para melhorar performance
CREATE INDEX IF NOT EXISTS idx_profiles_is_active ON public.profiles(is_active);

-- Política RLS para permitir gerentes atualizarem o status de usuários
CREATE POLICY "Gerentes podem atualizar status de usuários"
ON public.profiles
FOR UPDATE
USING (has_role(auth.uid(), 'gerente'::app_role))
WITH CHECK (has_role(auth.uid(), 'gerente'::app_role));