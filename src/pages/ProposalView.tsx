
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Eye } from "lucide-react";

import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Proposal } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { DownloadButtons } from "@/components/downloads/DownloadButtons";
import OpportunityItemList from "@/components/opportunity/OpportunityItemList";
import { proposalService } from "@/services/proposalService";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const ProposalView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [creatorName, setCreatorName] = useState<string>('');

  useEffect(() => {
    const fetchProposal = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const data = await proposalService.getProposal(id);
        setProposal(data);
        
        // Buscar nome do criador
        if (data.createdBy) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('name')
            .eq('id', data.createdBy)
            .single();
          
          if (profile?.name) {
            setCreatorName(profile.name);
          }
        }
      } catch (error) {
        console.error("Erro ao carregar proposta:", error);
        toast({
          title: "Erro ao carregar proposta",
          description: "Não foi possível carregar os dados da proposta.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProposal();
  }, [id]);

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      draft: { label: "Rascunho", className: "bg-gray-500" },
      pending_review: { label: "Aguardando Revisão", className: "bg-amber-500" },
      in_review: { label: "Em Revisão", className: "bg-blue-500" },
      approved: { label: "Aprovada", className: "bg-green-500" },
      rejected: { label: "Rejeitada", className: "bg-red-500" }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.draft;
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR");
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-center py-32">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
              <p className="mt-4 text-muted-foreground">Carregando proposta...</p>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!proposal) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-6">
          <div className="text-center py-32">
            <h2 className="text-2xl font-bold">Proposta não encontrada</h2>
            <p className="text-muted-foreground mt-2">A proposta solicitada não existe.</p>
            <Button className="mt-4" onClick={() => navigate("/proposals")}>
              Voltar para Propostas
            </Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-6 md:py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Button variant="outline" onClick={() => navigate("/proposals")}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
              <div>
                <h1 className="text-2xl font-bold md:text-3xl">Proposta #{proposal.proposalNumber}</h1>
                <div className="flex items-center gap-2 mt-1">
                  {getStatusBadge(proposal.status)}
                  <span className="text-sm text-muted-foreground">
                    Criada em {formatDate(proposal.createdAt)}
                  </span>
                </div>
              </div>
            </div>
            
            <DownloadButtons proposal={proposal} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Informações da Proposta</CardTitle>
                <CardDescription>Detalhes do cliente e condições</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Cliente</label>
                  <p className="text-lg font-semibold">{proposal.clientName}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Data de Entrega</label>
                    <p>{formatDate(proposal.expectedDeliveryDate)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Condições de Pagamento</label>
                    <p>{proposal.paymentTerms}</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Resumo</label>
                  <p className="mt-1">{proposal.summary}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resumo Financeiro</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Valor Total</label>
                  <p className="text-2xl font-bold text-primary">{formatCurrency(proposal.totalValue)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Total de Itens</label>
                  <p>{proposal.items.length} {proposal.items.length === 1 ? 'item' : 'itens'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Criado por</label>
                  <p>{creatorName || 'Carregando...'}</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Itens da Proposta</CardTitle>
              <CardDescription>Lista completa dos itens incluídos na proposta</CardDescription>
            </CardHeader>
            <CardContent>
              <OpportunityItemList 
                items={proposal.items} 
                setItems={() => {}} 
                readonly={true}
              />
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </MainLayout>
  );
};

export default ProposalView;
