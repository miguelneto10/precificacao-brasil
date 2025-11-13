-- Criar enums para status e tipos
CREATE TYPE proposal_status AS ENUM (
  'draft',
  'pending_review',
  'in_review',
  'approved',
  'rejected',
  'sent',
  'won',
  'lost'
);

CREATE TYPE element_type AS ENUM (
  'material',
  'labor',
  'equipment',
  'other'
);

-- Tabela principal de propostas
CREATE TABLE public.proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_number TEXT NOT NULL UNIQUE,
  client_company_name TEXT NOT NULL,
  status proposal_status NOT NULL DEFAULT 'draft',
  created_by UUID NOT NULL REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  version INTEGER NOT NULL DEFAULT 1,
  total_value DECIMAL(15,2) NOT NULL DEFAULT 0,
  
  -- Detalhes da proposta
  expected_delivery_date DATE NOT NULL,
  proposal_validity_days INTEGER NOT NULL DEFAULT 30,
  proposal_validity_start DATE NOT NULL,
  proposal_validity_end DATE NOT NULL,
  payment_terms_days INTEGER NOT NULL DEFAULT 30,
  dimensioning_responsible TEXT NOT NULL,
  evaluation_responsible TEXT,
  
  -- Ajuste contratual
  contractual_adjustment_indicator TEXT NOT NULL,
  contractual_adjustment_percentage DECIMAL(5,2),
  contractual_adjustment_base_month TEXT NOT NULL,
  
  -- Localização do serviço
  service_location_address TEXT NOT NULL,
  service_location_lat DECIMAL(10,8),
  service_location_lng DECIMAL(11,8),
  
  summary TEXT NOT NULL,
  
  -- Campos de revisão
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ,
  rejection_reason TEXT,
  
  -- Campos legados para compatibilidade
  client_name TEXT,
  payment_terms TEXT
);

CREATE INDEX idx_proposals_status ON public.proposals(status);
CREATE INDEX idx_proposals_created_by ON public.proposals(created_by);
CREATE INDEX idx_proposals_created_at ON public.proposals(created_at DESC);

-- Tabela de itens da proposta
CREATE TABLE public.proposal_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_id UUID NOT NULL REFERENCES public.proposals(id) ON DELETE CASCADE,
  cost_item_id TEXT NOT NULL,
  cost_item_name TEXT NOT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  hours DECIMAL(10,2),
  km DECIMAL(10,2),
  unit_cost DECIMAL(15,2) NOT NULL,
  total_cost DECIMAL(15,2) NOT NULL,
  category TEXT NOT NULL,
  unit_of_measure TEXT NOT NULL,
  
  -- Composição de custos
  direct_cost DECIMAL(15,2),
  material_cost DECIMAL(15,2),
  labor_cost DECIMAL(15,2),
  equipment_cost DECIMAL(15,2),
  markup DECIMAL(5,2),
  
  code TEXT,
  description TEXT,
  
  -- Status de aprovação
  approved BOOLEAN,
  rejection_reason TEXT,
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_proposal_items_proposal_id ON public.proposal_items(proposal_id);

-- Tabela de elementos (subitens)
CREATE TABLE public.proposal_item_elements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  proposal_item_id UUID NOT NULL REFERENCES public.proposal_items(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  quantity DECIMAL(10,2) NOT NULL,
  unit_cost DECIMAL(15,2) NOT NULL,
  total_cost DECIMAL(15,2) NOT NULL,
  type element_type NOT NULL,
  unit_of_measure TEXT NOT NULL,
  
  -- Status de aprovação
  approved BOOLEAN,
  rejection_reason TEXT,
  
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_proposal_item_elements_item_id ON public.proposal_item_elements(proposal_item_id);

-- Tabela de notificações
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  proposal_id UUID REFERENCES public.proposals(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_read ON public.notifications(read);
CREATE INDEX idx_notifications_created_at ON public.notifications(created_at DESC);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_proposals_updated_at 
  BEFORE UPDATE ON public.proposals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_proposal_items_updated_at 
  BEFORE UPDATE ON public.proposal_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Habilitar RLS em todas as tabelas
ALTER TABLE public.proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposal_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposal_item_elements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies para proposals
CREATE POLICY "Vendedores podem criar propostas"
  ON public.proposals FOR INSERT
  TO authenticated
  WITH CHECK (
    public.has_role(auth.uid(), 'vendedor'::app_role) AND
    auth.uid() = created_by
  );

CREATE POLICY "Vendedores podem editar próprias propostas draft"
  ON public.proposals FOR UPDATE
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'vendedor'::app_role) AND
    auth.uid() = created_by AND
    status = 'draft'
  );

CREATE POLICY "Vendedores podem ver próprias propostas"
  ON public.proposals FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'vendedor'::app_role) AND
    auth.uid() = created_by
  );

CREATE POLICY "Analistas/Gerentes podem ver todas propostas"
  ON public.proposals FOR SELECT
  TO authenticated
  USING (
    public.has_role(auth.uid(), 'analista'::app_role) OR 
    public.has_role(auth.uid(), 'gerente'::app_role)
  );

CREATE POLICY "Analistas/Gerentes podem revisar propostas"
  ON public.proposals FOR UPDATE
  TO authenticated
  USING (
    (public.has_role(auth.uid(), 'analista'::app_role) OR 
     public.has_role(auth.uid(), 'gerente'::app_role)) AND
    status IN ('pending_review', 'in_review')
  );

-- RLS Policies para proposal_items
CREATE POLICY "Ver itens de propostas autorizadas"
  ON public.proposal_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.proposals
      WHERE proposals.id = proposal_items.proposal_id
      AND (
        (auth.uid() = proposals.created_by) OR
        (public.has_role(auth.uid(), 'analista'::app_role)) OR
        (public.has_role(auth.uid(), 'gerente'::app_role))
      )
    )
  );

CREATE POLICY "Inserir itens em propostas autorizadas"
  ON public.proposal_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.proposals
      WHERE proposals.id = proposal_items.proposal_id
      AND auth.uid() = proposals.created_by
      AND proposals.status = 'draft'
    )
  );

CREATE POLICY "Atualizar itens durante revisão"
  ON public.proposal_items FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.proposals
      WHERE proposals.id = proposal_items.proposal_id
      AND (
        (auth.uid() = proposals.created_by AND proposals.status = 'draft') OR
        ((public.has_role(auth.uid(), 'analista'::app_role) OR 
          public.has_role(auth.uid(), 'gerente'::app_role)) AND 
          proposals.status IN ('pending_review', 'in_review'))
      )
    )
  );

-- RLS Policies para proposal_item_elements
CREATE POLICY "Ver elementos de itens autorizados"
  ON public.proposal_item_elements FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.proposal_items pi
      JOIN public.proposals p ON p.id = pi.proposal_id
      WHERE pi.id = proposal_item_elements.proposal_item_id
      AND (
        (auth.uid() = p.created_by) OR
        (public.has_role(auth.uid(), 'analista'::app_role)) OR
        (public.has_role(auth.uid(), 'gerente'::app_role))
      )
    )
  );

CREATE POLICY "Inserir elementos em itens autorizados"
  ON public.proposal_item_elements FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.proposal_items pi
      JOIN public.proposals p ON p.id = pi.proposal_id
      WHERE pi.id = proposal_item_elements.proposal_item_id
      AND auth.uid() = p.created_by
      AND p.status = 'draft'
    )
  );

CREATE POLICY "Atualizar elementos durante revisão"
  ON public.proposal_item_elements FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.proposal_items pi
      JOIN public.proposals p ON p.id = pi.proposal_id
      WHERE pi.id = proposal_item_elements.proposal_item_id
      AND (
        (auth.uid() = p.created_by AND p.status = 'draft') OR
        ((public.has_role(auth.uid(), 'analista'::app_role) OR 
          public.has_role(auth.uid(), 'gerente'::app_role)) AND 
          p.status IN ('pending_review', 'in_review'))
      )
    )
  );

-- RLS Policies para notifications
CREATE POLICY "Ver próprias notificações"
  ON public.notifications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Atualizar próprias notificações"
  ON public.notifications FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Sistema pode inserir notificações"
  ON public.notifications FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Habilitar realtime para notificações
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;