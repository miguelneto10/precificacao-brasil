
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Filter, Plus, Search, MoreVertical, Eye, Edit, Trash2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Proposal, ProposalStatus } from "@/types";
import { proposalService } from "@/services/proposalService";
import { formatCurrency } from "@/lib/utils";

const statusMap: Record<ProposalStatus, { label: string; color: string }> = {
  draft: { label: "Rascunho", color: "bg-slate-500" },
  pending_review: { label: "Aguardando Revisão", color: "bg-amber-500" },
  in_review: { label: "Em Revisão", color: "bg-blue-500" },
  approved: { label: "Aprovada", color: "bg-green-500" },
  rejected: { label: "Rejeitada", color: "bg-red-500" },
  sent: { label: "Enviada", color: "bg-purple-500" },
  won: { label: "Ganha", color: "bg-emerald-500" },
  lost: { label: "Perdida", color: "bg-gray-500" },
};

const Proposals = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, hasRole } = useAuth();
  const { data: proposals = [], isLoading } = useQuery({
    queryKey: ["proposals"],
    queryFn: async () => {
      console.log('[Proposals] Iniciando fetch de propostas...');
      const result = await proposalService.getProposals();
      console.log('[Proposals] Propostas recebidas:', result?.length || 0);
      return result;
    },
    refetchOnWindowFocus: true,
    refetchOnMount: 'always',
  });

  const [filteredProposals, setFilteredProposals] = useState<Proposal[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProposalStatus | "all">("all");

  useEffect(() => {
    if (proposals) {
      console.log('[Proposals] Propostas carregadas do banco:', proposals.length);
      let filtered = [...proposals];

      if (searchTerm) {
        filtered = filtered.filter(
          (proposal) =>
            proposal.clientCompanyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            proposal.proposalNumber.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }

      if (statusFilter !== "all") {
        filtered = filtered.filter((proposal) => proposal.status === statusFilter);
      }

      console.log('[Proposals] Propostas após filtros:', filtered.length);
      setFilteredProposals(filtered);
    }
  }, [proposals, searchTerm, statusFilter]);

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    };
    return new Date(dateString).toLocaleDateString("pt-BR", options);
  };

  const handleEditRejected = async (proposalId: string) => {
    try {
      const proposal = await proposalService.getProposal(proposalId);
      localStorage.setItem('currentProposalItems', JSON.stringify(proposal.items || []));
      navigate('/proposals/new', { 
        state: { 
          editMode: true, 
          proposalId: proposalId,
          proposal: proposal 
        } 
      });
    } catch (error) {
      console.error('Erro ao carregar proposta para edição:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar a proposta para edição.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (proposalId: string) => {
    if (!confirm('Tem certeza que deseja deletar esta proposta? Esta ação não pode ser desfeita.')) {
      return;
    }
    
    try {
      const { error } = await supabase
        .from('proposals')
        .delete()
        .eq('id', proposalId);
      
      if (error) throw error;
      
      queryClient.invalidateQueries({ queryKey: ['proposals'] });
      
      toast({
        title: "Sucesso",
        description: "Proposta deletada com sucesso",
      });
    } catch (error) {
      console.error('Erro ao deletar proposta:', error);
      toast({
        title: "Erro",
        description: "Não foi possível deletar a proposta",
        variant: "destructive",
      });
    }
  };

  const handleUpdateStatus = async (proposalId: string, status: 'won' | 'lost') => {
    const statusLabel = status === 'won' ? 'ganha' : 'perdida';
    
    if (!confirm(`Tem certeza que deseja marcar esta proposta como ${statusLabel}?`)) {
      return;
    }
    
    try {
      await proposalService.updateProposalStatus(proposalId, status);
      
      queryClient.invalidateQueries({ queryKey: ['proposals'] });
      
      toast({
        title: "Sucesso",
        description: `Proposta marcada como ${statusLabel}`,
      });
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o status da proposta",
        variant: "destructive",
      });
    }
  };

  const getActionButton = (proposal: Proposal) => {
    const isRejected = proposal.status === "rejected";
    const isPendingReview = proposal.status === "pending_review";
    const isApproved = proposal.status === "approved";
    const canDelete = hasRole('gerente') || (user?.id === proposal.createdBy);
    const canMarkWonLost = (hasRole(['gerente', 'analista']) || user?.id === proposal.createdBy) && isApproved;

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Ações</DropdownMenuLabel>
          <DropdownMenuSeparator />
          
          {isPendingReview ? (
            <DropdownMenuItem asChild>
              <Link to={`/proposals/${proposal.id}/review`} className="cursor-pointer">
                <Eye className="mr-2 h-4 w-4" />
                Revisar
              </Link>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem asChild>
              <Link to={`/proposals/${proposal.id}/view`} className="cursor-pointer">
                <Eye className="mr-2 h-4 w-4" />
                Visualizar
              </Link>
            </DropdownMenuItem>
          )}
          
          {isRejected && (
            <DropdownMenuItem 
              onClick={() => handleEditRejected(proposal.id)}
              className="cursor-pointer"
            >
              <Edit className="mr-2 h-4 w-4" />
              Editar
            </DropdownMenuItem>
          )}
          
          {canMarkWonLost && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={() => handleUpdateStatus(proposal.id, 'won')}
                className="cursor-pointer text-emerald-600 focus:text-emerald-600"
              >
                <span className="mr-2">✓</span>
                Marcar como Ganha
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => handleUpdateStatus(proposal.id, 'lost')}
                className="cursor-pointer text-rose-600 focus:text-rose-600"
              >
                <span className="mr-2">✗</span>
                Marcar como Perdida
              </DropdownMenuItem>
            </>
          )}
          
          {canDelete && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={() => handleDelete(proposal.id)}
                className="cursor-pointer text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Deletar
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-6 md:py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
            <div>
              <h1 className="text-2xl font-bold md:text-3xl">Propostas</h1>
              <p className="text-muted-foreground mt-1">
                Gerencie e acompanhe todas as suas propostas
              </p>
            </div>
            <Button className="bg-ambipar hover:bg-ambipar-dark" size="lg" asChild>
              <Link to="/proposals/new">
                <Plus className="mr-1 h-4 w-4" /> Nova Oportunidade
              </Link>
            </Button>
          </div>

          <Card className="mb-8">
            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle>Todas as Propostas</CardTitle>
                  <CardDescription>
                    Lista de todas as propostas no sistema
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative flex-grow">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar propostas..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 min-w-[200px]"
                    />
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon">
                        <Filter className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Filtrar por Status</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setStatusFilter("all")}>
                        Todos
                      </DropdownMenuItem>
                      {Object.entries(statusMap).map(([status, { label }]) => (
                        <DropdownMenuItem
                          key={status}
                          onClick={() => setStatusFilter(status as ProposalStatus)}
                        >
                          {label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="py-32 text-center">
                  <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
                  <p className="mt-4 text-muted-foreground">Carregando propostas...</p>
                </div>
              ) : filteredProposals.length === 0 ? (
                <div className="py-32 text-center">
                  <p className="text-lg font-medium">Nenhuma proposta encontrada</p>
                  <p className="text-muted-foreground mt-1">
                    {searchTerm || statusFilter !== "all"
                      ? "Tente ajustar os filtros"
                      : "Comece criando uma nova oportunidade"}
                  </p>
                  {!searchTerm && statusFilter === "all" && (
                    <Button className="mt-4" asChild>
                      <Link to="/proposals/new">
                        <Plus className="mr-2 h-4 w-4" /> Criar Nova Oportunidade
                      </Link>
                    </Button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Cliente</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Data Criação</TableHead>
                        <TableHead className="text-right">Valor Total</TableHead>
                        <TableHead className="text-right">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredProposals.map((proposal) => (
                        <TableRow key={proposal.id}>
                          <TableCell className="font-medium">{proposal.proposalNumber}</TableCell>
                          <TableCell>{proposal.clientCompanyName}</TableCell>
                          <TableCell>
                            <Badge
                              className={`${statusMap[proposal.status].color} hover:${
                                statusMap[proposal.status].color
                              }`}
                            >
                              {statusMap[proposal.status].label}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDate(proposal.createdAt)}</TableCell>
                          <TableCell className="text-right">
                            {formatCurrency(proposal.totalValue)}
                          </TableCell>
                          <TableCell className="text-right">
                            {getActionButton(proposal)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </MainLayout>
  );
};

export default Proposals;
