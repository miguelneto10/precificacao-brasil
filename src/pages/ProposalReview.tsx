import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Check, X, Plus, Download, FileText } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Proposal, ProposalItem, ItemElement } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { DownloadButtons } from "@/components/opportunity/DownloadButtons";
import { proposalService } from "@/services/proposalService";

const ProposalReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [rejectionReasons, setRejectionReasons] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchProposal = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const data = await proposalService.getProposal(id);
        setProposal(data);
      } catch (error) {
        console.error("Erro ao carregar proposta:", error);
        toast({
          title: "Erro",
          description: "Não foi possível carregar a proposta",
          variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProposal();
  }, [id]);

  const handleItemApproval = (itemId: string, approved: boolean) => {
    if (!proposal) return;
    
    setProposal(prev => ({
      ...prev!,
      items: prev!.items.map(item => 
        item.id === itemId 
          ? { ...item, approved, rejectionReason: approved ? undefined : rejectionReasons[itemId] }
          : item
      )
    }));

    toast({
      title: approved ? "Item Aprovado" : "Item Rejeitado",
      description: `O item foi ${approved ? 'aprovado' : 'rejeitado'} com sucesso`,
    });
  };

  const handleElementApproval = (itemId: string, elementId: string, approved: boolean) => {
    if (!proposal) return;
    
    setProposal(prev => ({
      ...prev!,
      items: prev!.items.map(item => 
        item.id === itemId 
          ? {
              ...item,
              elements: item.elements?.map(element =>
                element.id === elementId
                  ? { ...element, approved, rejectionReason: approved ? undefined : rejectionReasons[elementId] }
                  : element
              )
            }
          : item
      )
    }));

    toast({
      title: approved ? "Subitem Aprovado" : "Subitem Rejeitado", 
      description: `O subitem foi ${approved ? 'aprovado' : 'rejeitado'} com sucesso`,
    });
  };

  const handleFinalReview = async () => {
    if (!proposal) return;
    
    setReviewing(true);
    try {
      const allItemsApproved = proposal.items.every(item => item.approved === true);
      const action = allItemsApproved ? 'approve' : 'reject';
      
      // Preparar review dos itens
      const itemsReview = proposal.items.map(item => ({
        itemId: item.id,
        approved: item.approved,
        rejectionReason: item.rejectionReason,
        elementsReview: item.elements?.map(element => ({
          elementId: element.id,
          approved: element.approved,
          rejectionReason: element.rejectionReason,
        })),
      }));

      // Obter motivo de rejeição geral se houver
      const generalRejectionReason = !allItemsApproved 
        ? proposal.items
            .filter(item => !item.approved && item.rejectionReason)
            .map(item => `${item.costItemName}: ${item.rejectionReason}`)
            .join('; ')
        : undefined;

      await proposalService.reviewProposal(
        proposal.id, 
        action, 
        itemsReview, 
        generalRejectionReason
      );
      
      toast({
        title: `Proposta ${allItemsApproved ? 'Aprovada' : 'Rejeitada'}`,
        description: `A proposta foi ${allItemsApproved ? 'aprovada' : 'rejeitada'} e o vendedor foi notificado`,
      });
      
      // Invalidar cache para atualizar a lista de propostas
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      
      navigate("/proposals");
    } catch (error) {
      console.error('Erro ao finalizar revisão:', error);
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao finalizar a revisão",
        variant: "destructive",
      });
    } finally {
      setReviewing(false);
    }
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
            <p className="text-muted-foreground mt-2">A proposta solicitada não existe ou você não tem permissão para revisá-la.</p>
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
              <h1 className="text-2xl font-bold md:text-3xl">Revisar Proposta #{proposal.proposalNumber}</h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge className="bg-amber-500">
                  Aguardando Revisão
                </Badge>
                <span className="text-sm text-muted-foreground">
                  Criada em {formatDate(proposal.createdAt)}
                </span>
              </div>
            </div>
            </div>
            
            <DownloadButtons 
              proposal={proposal}
              onDownloadPdf={() => console.log('Download PDF')}
              onDownloadExcel={() => console.log('Download Excel')}
            />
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
                  <p className="text-lg font-semibold">{proposal.clientCompanyName}</p>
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
                <CardTitle>Resumo da Revisão</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Valor Total</label>
                  <p className="text-2xl font-bold text-primary">{formatCurrency(proposal.totalValue)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Itens para Revisar</label>
                  <p>{proposal.items.length} {proposal.items.length === 1 ? 'item' : 'itens'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status da Revisão</label>
                  <p className="text-sm">
                    {proposal.items.filter(item => item.approved === true).length} aprovados, {" "}
                    {proposal.items.filter(item => item.approved === false).length} rejeitados, {" "}
                    {proposal.items.filter(item => item.approved === undefined).length} pendentes
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Revisão de Itens</CardTitle>
              <CardDescription>Aprove ou rejeite cada item e seus subitens</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {proposal.items.map((item) => (
                  <div key={item.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="font-semibold">{item.costItemName}</h3>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                        <div className="flex gap-4 mt-2 text-sm">
                          <span>Qtd: {item.quantity}</span>
                          <span>Unit: {formatCurrency(item.unitCost)}</span>
                          <span className="font-medium">Total: {formatCurrency(item.totalCost)}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.approved === true && <Badge className="bg-green-500">Aprovado</Badge>}
                        {item.approved === false && <Badge className="bg-red-500">Rejeitado</Badge>}
                        {item.approved === undefined && <Badge variant="outline">Pendente</Badge>}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleItemApproval(item.id, true)}
                          className="text-green-600 hover:bg-green-50"
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleItemApproval(item.id, false)}
                          className="text-red-600 hover:bg-red-50"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {item.elements && item.elements.length > 0 && (
                      <div className="mt-4 bg-muted/20 rounded-lg p-3">
                        <h4 className="font-medium mb-3">Subitens:</h4>
                        <div className="space-y-2">
                          {item.elements.map((element) => (
                            <div key={element.id} className="flex items-center justify-between bg-background rounded p-2">
                              <div className="flex-1">
                                <span className="font-medium">{element.name}</span>
                                <div className="flex gap-4 mt-1 text-sm text-muted-foreground">
                                  <span>Qtd: {element.quantity}</span>
                                  <span>Unit: {formatCurrency(element.unitCost)}</span>
                                  <span>Total: {formatCurrency(element.totalCost)}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                {element.approved === true && <Badge className="bg-green-500 text-xs">Aprovado</Badge>}
                                {element.approved === false && <Badge className="bg-red-500 text-xs">Rejeitado</Badge>}
                                {element.approved === undefined && <Badge variant="outline" className="text-xs">Pendente</Badge>}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleElementApproval(item.id, element.id, true)}
                                  className="h-8 w-8 p-0 text-green-600 hover:bg-green-50"
                                >
                                  <Check className="h-3 w-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleElementApproval(item.id, element.id, false)}
                                  className="h-8 w-8 p-0 text-red-600 hover:bg-red-50"
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {item.approved === false && (
                      <div className="mt-4">
                        <label className="text-sm font-medium">Motivo da Rejeição:</label>
                        <Textarea
                          placeholder="Descreva o motivo da rejeição..."
                          value={rejectionReasons[item.id] || ""}
                          onChange={(e) => setRejectionReasons(prev => ({
                            ...prev,
                            [item.id]: e.target.value
                          }))}
                          className="mt-1"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-4 mt-8 pt-6 border-t">
                <Button variant="outline" onClick={() => navigate("/proposals")}>
                  Cancelar
                </Button>
                <Button onClick={handleFinalReview} disabled={reviewing}>
                  {reviewing ? "Finalizando..." : "Finalizar Revisão"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </MainLayout>
  );
};

export default ProposalReview;
