-- Criar tabela cost_items
CREATE TABLE public.cost_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  unit_cost NUMERIC NOT NULL,
  unit_of_measure TEXT NOT NULL,
  category TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  code TEXT,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID NOT NULL REFERENCES auth.users(id)
);

-- Enable Row Level Security
ALTER TABLE public.cost_items ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para cost_items
CREATE POLICY "Todos usuários autenticados podem ver cost items"
ON public.cost_items
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Analistas e Gerentes podem criar cost items"
ON public.cost_items
FOR INSERT
TO authenticated
WITH CHECK (
  has_role(auth.uid(), 'analista') OR 
  has_role(auth.uid(), 'gerente')
);

CREATE POLICY "Analistas e Gerentes podem atualizar cost items"
ON public.cost_items
FOR UPDATE
TO authenticated
USING (
  has_role(auth.uid(), 'analista') OR 
  has_role(auth.uid(), 'gerente')
);

CREATE POLICY "Analistas e Gerentes podem deletar cost items"
ON public.cost_items
FOR DELETE
TO authenticated
USING (
  has_role(auth.uid(), 'analista') OR 
  has_role(auth.uid(), 'gerente')
);

-- Trigger para atualizar updated_at
CREATE TRIGGER update_cost_items_updated_at
BEFORE UPDATE ON public.cost_items
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Inserir dados de exemplo (usando um user_id genérico que será ajustado)
INSERT INTO public.cost_items (name, unit_cost, unit_of_measure, category, tags, code, description, created_by)
VALUES
  ('Análise de Solo', 350.00, 'UND', 'Laboratório', ARRAY['análise', 'solo', 'laboratório'], 'LAB-001', 'Análise completa de caracterização do solo', (SELECT id FROM auth.users LIMIT 1)),
  ('Coleta de Água', 150.00, 'UND', 'Amostragem', ARRAY['coleta', 'água', 'ambiental'], 'AMB-001', 'Coleta de amostra de água superficial', (SELECT id FROM auth.users LIMIT 1)),
  ('Relatório Técnico', 800.00, 'UND', 'Consultoria', ARRAY['relatório', 'técnico', 'consultoria'], 'CON-001', 'Elaboração de relatório técnico completo', (SELECT id FROM auth.users LIMIT 1)),
  ('Visita Técnica', 500.00, 'VIAGEM', 'Deslocamento', ARRAY['visita', 'técnica', 'deslocamento'], 'DES-001', 'Visita técnica com profissional especializado', (SELECT id FROM auth.users LIMIT 1)),
  ('Ensaio de Permeabilidade', 450.00, 'UND', 'Laboratório', ARRAY['ensaio', 'permeabilidade', 'solo'], 'LAB-002', 'Ensaio de permeabilidade em solo', (SELECT id FROM auth.users LIMIT 1)),
  ('Topografia', 1200.00, 'HA', 'Levantamento', ARRAY['topografia', 'levantamento', 'campo'], 'LEV-001', 'Levantamento topográfico', (SELECT id FROM auth.users LIMIT 1)),
  ('Monitoramento de Água Subterrânea', 300.00, 'UND', 'Monitoramento', ARRAY['monitoramento', 'água', 'poço'], 'MON-001', 'Monitoramento de poço de água subterrânea', (SELECT id FROM auth.users LIMIT 1)),
  ('Licenciamento Ambiental', 2500.00, 'UND', 'Consultoria', ARRAY['licença', 'ambiental', 'órgão'], 'CON-002', 'Processo de licenciamento ambiental', (SELECT id FROM auth.users LIMIT 1)),
  ('EIA/RIMA', 15000.00, 'UND', 'Consultoria', ARRAY['eia', 'rima', 'estudo'], 'CON-003', 'Estudo de Impacto Ambiental', (SELECT id FROM auth.users LIMIT 1)),
  ('Análise de Efluentes', 280.00, 'UND', 'Laboratório', ARRAY['efluente', 'análise', 'laboratório'], 'LAB-003', 'Análise físico-química de efluentes', (SELECT id FROM auth.users LIMIT 1));

-- Índices para melhor performance
CREATE INDEX idx_cost_items_category ON public.cost_items(category);
CREATE INDEX idx_cost_items_created_by ON public.cost_items(created_by);
CREATE INDEX idx_cost_items_tags ON public.cost_items USING GIN(tags);