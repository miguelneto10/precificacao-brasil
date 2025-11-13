
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Plus, Save, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProposalItem } from "@/types";
import OpportunityItemList from "@/components/opportunity/OpportunityItemList";
import { ProposalBasicForm, formSchema, ProposalFormValues } from "@/components/opportunity/ProposalBasicForm";
import ProposalActions from "@/components/opportunity/ProposalActions";
import { PreviewDialog, SendDialog } from "@/components/opportunity/ProposalDialogs";
import { toast } from "@/hooks/use-toast";

const NewOpportunity = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [items, setItems] = useState<ProposalItem[]>([]);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSendDialogOpen, setIsSendDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [editingProposalId, setEditingProposalId] = useState<string | null>(null);

  const form = useForm<ProposalFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      clientCompanyName: "",
      expectedDeliveryDate: new Date(),
      proposalValidityDays: 30,
      summary: "",
    },
  });

  // Load rejected proposal for editing or restore from localStorage
  useEffect(() => {
    const loadProposalData = async () => {
      // Priority 1: Load rejected proposal from navigation state
      if (location.state?.editMode && location.state?.proposal) {
        const proposal = location.state.proposal;
        setEditingProposalId(proposal.id);
        
        form.reset({
          proposalNumber: proposal.proposalNumber,
          clientCompanyName: proposal.clientCompanyName,
          expectedDeliveryDate: new Date(proposal.expectedDeliveryDate),
          proposalValidityDays: proposal.proposalValidityDays,
          summary: proposal.summary,
        });
        
        if (proposal.items) {
          setItems(proposal.items);
        }
        
        if (proposal.status === 'rejected') {
          await supabase
            .from('proposals')
            .update({ status: 'draft' })
            .eq('id', proposal.id);
        }
        return; // Stop here, don't load from localStorage
      }
      
      // Priority 2: Restore from localStorage (returning from add/edit item)
      const storedItems = localStorage.getItem('currentProposalItems');
      const storedFormData = localStorage.getItem('currentProposalFormData');
      
      if (storedItems) {
        try {
          const parsedItems = JSON.parse(storedItems);
          console.log('[NewOpportunity] Restaurando itens do localStorage:', parsedItems.length);
          setItems(parsedItems);
        } catch (error) {
          console.error("[NewOpportunity] Erro ao carregar itens:", error);
          localStorage.removeItem('currentProposalItems');
        }
      }
      
      if (storedFormData) {
        try {
          const parsedFormData = JSON.parse(storedFormData);
          console.log('[NewOpportunity] Restaurando dados do formulário');
          form.reset({
            proposalNumber: parsedFormData.proposalNumber,
            clientCompanyName: parsedFormData.clientCompanyName || "",
            expectedDeliveryDate: parsedFormData.expectedDeliveryDate 
              ? new Date(parsedFormData.expectedDeliveryDate) 
              : new Date(),
            proposalValidityDays: parsedFormData.proposalValidityDays || 30,
            summary: parsedFormData.summary || "",
          });
        } catch (error) {
          console.error("[NewOpportunity] Erro ao carregar dados do formulário:", error);
          localStorage.removeItem('currentProposalFormData');
        }
      }
    };
    
    loadProposalData();
  }, [location.state, form]);


  // Save items to localStorage whenever they change (except when editing rejected proposal)
  useEffect(() => {
    if (!location.state?.editMode) {
      localStorage.setItem('currentProposalItems', JSON.stringify(items));
    }
  }, [items, location.state?.editMode]);
  
  // Save form data to localStorage whenever it changes (except when editing rejected proposal)
  useEffect(() => {
    if (!location.state?.editMode) {
      const subscription = form.watch((value) => {
        localStorage.setItem('currentProposalFormData', JSON.stringify(value));
      });
      return () => subscription.unsubscribe();
    }
  }, [form, location.state?.editMode]);


  // Create an instance of the actions
  const actions = ProposalActions({
    form,
    items,
    onPreview: () => setIsPreviewOpen(true),
    isSaving,
    isSending,
    setIsSaving,
    setIsSending,
    setIsSendDialogOpen,
  });

  const getTotalValue = () => {
    return items.reduce((sum, item) => sum + (item.totalCost || 0), 0);
  };

  // Ensure we have all required data for the preview component
  const getPreviewData = () => {
    const values = form.getValues();
    return {
      proposalNumber: values.proposalNumber || "Será gerado ao salvar",
      clientCompanyName: values.clientCompanyName || "Razão Social da Empresa",
      expectedDeliveryDate: values.expectedDeliveryDate || new Date(),
      proposalValidityDays: values.proposalValidityDays || 30,
      paymentTermsDays: 30,
      dimensioningResponsible: "Sistema",
      evaluationResponsible: "A definir",
      contractualAdjustment: { indicator: "IPCA", percentage: 0, baseMonth: "Janeiro" },
      serviceLocation: { address: "A definir", coordinates: { lat: 0, lng: 0 } },
      summary: values.summary || "Resumo da Proposta",
      // Legacy fields for compatibility
      clientName: values.clientCompanyName || "Razão Social da Empresa",
      paymentTerms: "30 dias após emissão da NF",
    };
  };

  const handleAddItem = () => {
    // Items are already being saved to localStorage via useEffect
    navigate("/opportunity/add-item");
  };

  const handleEditItem = (item: ProposalItem) => {
    // Armazenar o item a ser editado no localStorage
    localStorage.setItem('editingItem', JSON.stringify(item));
    // Navegar para a página de adicionar item em modo de edição
    navigate("/opportunity/add-item?mode=edit&itemId=" + item.id);
  };

  const handleSaveDraft = async () => {
    const formData = form.getValues();
    await actions.saveAsDraft(formData, "draft");
  };

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-6 md:py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold md:text-3xl">Nova Oportunidade</h1>
            <Button
              onClick={() => navigate(-1)}
              variant="outline"
            >
              Voltar
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Informações Básicas</CardTitle>
              <CardDescription>
                Preencha as informações do cliente e da proposta
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ProposalBasicForm 
                form={form} 
                onSubmit={actions.onSubmit} 
              />
            </CardContent>
          </Card>

          <Card className="mt-8">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Itens da Proposta</CardTitle>
                <CardDescription>
                  Adicione os itens que compõem a proposta
                </CardDescription>
              </div>
              <Button 
                type="button"
                onClick={handleAddItem}
                size="sm"
              >
                <Plus className="mr-1 h-4 w-4" /> Adicionar Item
              </Button>
            </CardHeader>
            <CardContent>
              <OpportunityItemList 
                items={items} 
                setItems={setItems} 
                onEditItem={handleEditItem}
              />
            </CardContent>
          </Card>

          <div className="flex flex-wrap justify-end gap-4 mt-8">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => navigate(-1)}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={actions.handlePreview}
              disabled={isSaving || isSending}
            >
              Pré-visualizar
            </Button>
            <Button 
              type="button"
              variant="secondary" 
              onClick={handleSaveDraft}
              disabled={isSaving || isSending}
            >
              <Save className="mr-2 h-4 w-4" />
              {isSaving ? "Salvando..." : "Salvar Rascunho"}
            </Button>
            <Button 
              type="button"
              onClick={actions.handleOpenSendDialog}
              disabled={isSending || items.length === 0 || isSaving}
            >
              <Send className="mr-2 h-4 w-4" />
              Enviar para Revisão
            </Button>
          </div>

          {/* Preview Dialog */}
          <PreviewDialog
            isOpen={isPreviewOpen}
            onOpenChange={setIsPreviewOpen}
            formData={getPreviewData()}
            items={items}
            totalValue={getTotalValue()}
          />

          {/* Send for Review Dialog */}
          <SendDialog
            isOpen={isSendDialogOpen}
            onOpenChange={setIsSendDialogOpen}
            onSend={actions.sendForReview}
            isSending={isSending}
          />
        </motion.div>
      </div>
    </MainLayout>
  );
};

export default NewOpportunity;
