
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";

import { toast } from "@/hooks/use-toast";
import { ProposalItem, ProposalStatus } from "@/types";
import { proposalService } from "@/services/proposalService";
import { ProposalFormValues } from "./ProposalBasicForm";

interface ProposalActionsProps {
  form: ReturnType<typeof useForm<ProposalFormValues>>;
  items: ProposalItem[];
  onPreview: () => void;
  isSaving: boolean;
  isSending: boolean;
  setIsSaving: (value: boolean) => void;
  setIsSending: (value: boolean) => void;
  setIsSendDialogOpen: (value: boolean) => void;
}

const ProposalActions = ({
  form,
  items,
  onPreview,
  isSaving,
  isSending,
  setIsSaving,
  setIsSending,
  setIsSendDialogOpen,
}: ProposalActionsProps) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [savedProposal, setSavedProposal] = useState<any>(null);

  // Verificar se todos os dados básicos foram preenchidos
  const validateFormData = () => {
    const formData = form.getValues();
    const isValid = formData.clientCompanyName && formData.expectedDeliveryDate && formData.summary;
    
    if (!isValid) {
      form.trigger();
      toast({
        title: "Atenção",
        description: "Preencha todos os campos obrigatórios antes de continuar",
        variant: "destructive",
      });
    }
    
    return isValid;
  };
  
  // Verificar se há itens na proposta
  const validateItems = () => {
    if (items.length === 0) {
      toast({
        title: "Erro",
        description: "Adicione pelo menos um item à proposta",
        variant: "destructive",
      });
      return false;
    }
    return true;
  };

  const handlePreview = () => {
    if (!validateFormData()) return;
    
    // Podemos permitir preview mesmo sem itens
    onPreview();
  };

  const handleOpenSendDialog = () => {
    if (!validateFormData() || !validateItems()) return;
    
    setIsSendDialogOpen(true);
  };

  const saveAsDraft = async (data: ProposalFormValues, status: ProposalStatus = "draft") => {
    try {
      setIsSaving(true);
      console.log('[ProposalActions] Salvando proposta como rascunho...', { itemsCount: items.length, status });

      // Calcular o valor total da proposta corretamente
      // IMPORTANTE: apenas soma os totalCost dos itens principais
      // Os elementos já estão incluídos no totalCost de cada item
      const totalValue = items.reduce((total, item) => total + (item.totalCost || 0), 0);
      console.log('[ProposalActions] Total calculado:', totalValue);

      // Criar a proposta com os dados do formulário e os itens
      const proposal = {
        ...data,
        items,
        status,
        totalValue
      };

      const savedProposal = await proposalService.createProposal(proposal);
      console.log('[ProposalActions] Proposta salva com sucesso:', savedProposal.proposalNumber);
      
      toast({
        title: "Sucesso",
        description: `Proposta ${savedProposal.proposalNumber} salva com sucesso`,
      });
      
      setSavedProposal(savedProposal);
      
      // Limpar localStorage após salvar
      localStorage.removeItem('currentProposalItems');
      localStorage.removeItem('currentProposalFormData');
      localStorage.removeItem('editingItem');
      console.log('[ProposalActions] localStorage limpo');
      
      // Invalidar cache do React Query para atualizar a lista
      await queryClient.invalidateQueries({ queryKey: ["proposals"] });
      console.log('[ProposalActions] Cache invalidado');
      
      // Navegar para a lista de propostas
      navigate("/proposals");
      
      setIsSaving(false);
      return savedProposal;
    } catch (error) {
      console.error("[ProposalActions] Erro ao salvar:", error);
      toast({
        title: "Erro",
        description: error instanceof Error ? error.message : "Erro ao salvar proposta",
        variant: "destructive",
      });
      setIsSaving(false);
      return null;
    }
  };

  const sendForReview = async () => {
    try {
      setIsSending(true);
      console.log('[ProposalActions] Enviando proposta para revisão...');
      const data = form.getValues();
      
      // Valida novamente antes de enviar
      if (!validateFormData() || !validateItems()) {
        setIsSending(false);
        return;
      }
      
      // Salva como draft primeiro se ainda não foi salva
      let proposalToSend = savedProposal;
      if (!proposalToSend) {
        console.log('[ProposalActions] Proposta não salva, salvando antes de enviar...');
        proposalToSend = await saveAsDraft(data, "draft");
      }
      
      if (!proposalToSend) {
        setIsSending(false);
        return;
      }
      
      // Envia para revisão usando a edge function
      await proposalService.submitForReview(proposalToSend.id);
      console.log('[ProposalActions] Proposta enviada para revisão:', proposalToSend.proposalNumber);
      
      toast({
        title: "Enviado",
        description: `Proposta ${proposalToSend.proposalNumber} enviada para revisão`,
      });
      
      setIsSendDialogOpen(false);
      setIsSending(false);
      
      // Limpar localStorage
      localStorage.removeItem('currentProposalItems');
      localStorage.removeItem('currentProposalFormData');
      localStorage.removeItem('editingItem');
      console.log('[ProposalActions] localStorage limpo após envio');
      
      // Invalidar cache do React Query para atualizar a lista
      await queryClient.invalidateQueries({ queryKey: ["proposals"] });
      console.log('[ProposalActions] Cache invalidado após envio');
      
      navigate("/proposals");
    } catch (error) {
      console.error("[ProposalActions] Erro ao enviar:", error);
      toast({
        title: "Erro",
        description: error instanceof Error ? error.message : "Erro ao enviar",
        variant: "destructive",
      });
      setIsSending(false);
    }
  };

  const onSubmit = async (data: ProposalFormValues) => {
    const proposal = await saveAsDraft(data);
    if (proposal) {
      // Stay on the page but show success message
      form.reset(data); // Keep form data
    }
  };

  return {
    handlePreview,
    handleOpenSendDialog,
    saveAsDraft,
    sendForReview,
    onSubmit,
  };
};

export default ProposalActions;
