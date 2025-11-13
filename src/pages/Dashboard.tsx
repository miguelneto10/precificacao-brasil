import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { proposalService } from '@/services/proposalService';
import MainLayout from '@/components/MainLayout';
import StatsCard from '@/components/dashboard/StatsCard';
import RecentProposalsTable from '@/components/dashboard/RecentProposalsTable';
import ProposalCharts from '@/components/dashboard/ProposalCharts';
import ActionAlertsCard from '@/components/dashboard/ActionAlertsCard';
import PeriodFilter from '@/components/dashboard/PeriodFilter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/AuthContext';
import { formatCurrency } from '@/lib/utils';
import { 
  FileText, 
  DollarSign, 
  TrendingUp, 
  CheckCircle2, 
  XCircle, 
  Award 
} from 'lucide-react';
import { subDays, subMonths, isSameMonth } from 'date-fns';

const Dashboard = () => {
  const { user, hasRole } = useAuth();
  const [period, setPeriod] = useState('30');
  
  // Fetch all proposals
  const { 
    data: allProposals = [], 
    isLoading: proposalsLoading 
  } = useQuery({
    queryKey: ['proposals'],
    queryFn: proposalService.getProposals,
    staleTime: 1000 * 30,
  });

  // Fetch proposals for review (only for analysts and managers)
  const { 
    data: proposalsForReview = [], 
    isLoading: reviewLoading 
  } = useQuery({
    queryKey: ['proposalsForReview'],
    queryFn: () => proposalService.getProposalsForReview(),
    enabled: hasRole(['analista', 'gerente']),
    staleTime: 1000 * 30,
  });

  // Filter proposals by period
  const getFilteredProposals = () => {
    if (period === 'all') return allProposals;
    
    const daysAgo = parseInt(period);
    const cutoffDate = subDays(new Date(), daysAgo);
    
    return allProposals.filter(p => 
      new Date(p.createdAt) >= cutoffDate
    );
  };

  const filteredProposals = getFilteredProposals();

  // Calculate current period stats
  const totalProposals = filteredProposals.length;
  const totalValue = filteredProposals.reduce((sum, p) => sum + (p.totalValue || 0), 0);
  
  const pendingProposals = filteredProposals.filter(p => p.status === 'pending_review').length;
  const approvedProposals = filteredProposals.filter(p => p.status === 'approved');
  const approvedValue = approvedProposals.reduce((sum, p) => sum + (p.totalValue || 0), 0);
  const inAnalysisValue = filteredProposals
    .filter(p => p.status === 'in_review')
    .reduce((sum, p) => sum + (p.totalValue || 0), 0);
  
  const wonProposals = filteredProposals.filter(p => p.status === 'won');
  const wonCount = wonProposals.length;
  const wonValue = wonProposals.reduce((sum, p) => sum + (p.totalValue || 0), 0);
  
  const lostProposals = filteredProposals.filter(p => p.status === 'lost');
  const lostCount = lostProposals.length;
  const lostValue = lostProposals.reduce((sum, p) => sum + (p.totalValue || 0), 0);
  
  // Taxa de aprovação: incluir approved, won e lost (todas foram aprovadas em algum momento)
  const approvalRate = totalProposals > 0 
    ? (((approvedProposals.length + wonCount + lostCount) / totalProposals) * 100).toFixed(1) 
    : '0';

  // Proposta mais valiosa: considerar apenas propostas ganhas (won)
  const mostValuableProposal = wonProposals.length > 0 
    ? wonProposals.reduce((max, p) => (p.totalValue > (max?.totalValue || 0)) ? p : max, wonProposals[0])
    : null;

  // Calculate trends (compare with previous month)
  const lastMonth = subMonths(new Date(), 1);
  const lastMonthProposals = allProposals.filter(p => {
    const proposalDate = new Date(p.createdAt);
    return isSameMonth(proposalDate, lastMonth);
  });

  const currentMonthProposals = allProposals.filter(p => {
    const proposalDate = new Date(p.createdAt);
    return isSameMonth(proposalDate, new Date());
  });

  const calculateTrend = (current: number, previous: number) => {
    if (previous === 0) return null;
    const change = ((current - previous) / previous) * 100;
    return {
      value: Math.abs(Math.round(change)),
      positive: change >= 0
    };
  };

  const lastMonthApproved = lastMonthProposals.filter(p => p.status === 'approved').length;
  const currentMonthApproved = currentMonthProposals.filter(p => p.status === 'approved').length;
  const approvalTrend = calculateTrend(currentMonthApproved, lastMonthApproved);

  const lastMonthValue = lastMonthProposals.reduce((sum, p) => sum + (p.totalValue || 0), 0);
  const currentMonthValue = currentMonthProposals.reduce((sum, p) => sum + (p.totalValue || 0), 0);
  const valueTrend = calculateTrend(currentMonthValue, lastMonthValue);

  const lastMonthWon = lastMonthProposals.filter(p => p.status === 'won').length;
  const currentMonthWon = currentMonthProposals.filter(p => p.status === 'won').length;
  const wonTrend = calculateTrend(currentMonthWon, lastMonthWon);

  // Get recent proposals (last 5)
  const recentProposals = allProposals.slice(0, 5);

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-6 md:py-8">
        {/* Welcome section */}
        <div className="mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-2xl font-bold md:text-3xl">Bem-vindo, {user?.name?.split(' ')[0] || 'Usuário'}!</h1>
              <p className="text-muted-foreground mt-1">
                Confira o resumo das suas atividades e propostas recentes
              </p>
            </div>
            <PeriodFilter value={period} onValueChange={setPeriod} />
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-4 mb-8">
          <Button className="bg-ambipar hover:bg-ambipar-dark" size="lg" asChild>
            <Link to="/proposals/new">Nova Oportunidade</Link>
          </Button>
          
          <Button variant="outline" size="lg" asChild>
            <Link to="/proposals">Ver Todas Propostas</Link>
          </Button>
        </div>

        {/* Stats cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
          {proposalsLoading ? (
            <>
              {[...Array(6)].map((_, i) => (
                <Card key={i}>
                  <CardHeader className="pb-2">
                    <Skeleton className="h-4 w-28" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-8 w-20 mb-2" />
                    <Skeleton className="h-4 w-full" />
                  </CardContent>
                </Card>
              ))}
            </>
          ) : (
            <>
              <StatsCard
                title="Total de Propostas"
                value={totalProposals}
                description={`Total de propostas no período selecionado`}
                icon={<FileText />}
              />
              
              <StatsCard
                title="Valor Total do Pipeline"
                value={formatCurrency(totalValue)}
                description="Soma de todas as propostas"
                icon={<DollarSign />}
                trend={valueTrend}
              />
              
              <StatsCard
                title="Taxa de Aprovação"
                value={`${approvalRate}%`}
                description={`${approvedProposals.length} de ${totalProposals} propostas aprovadas`}
                icon={<TrendingUp />}
                trend={approvalTrend}
              />
              
              <StatsCard
                title="Propostas Ganhas"
                value={wonCount}
                description={formatCurrency(wonValue)}
                icon={<CheckCircle2 />}
                className="border-l-4 border-l-green-500"
                trend={wonTrend}
              />
              
              <StatsCard
                title="Propostas Perdidas"
                value={lostCount}
                description={formatCurrency(lostValue)}
                icon={<XCircle />}
                className="border-l-4 border-l-red-500"
              />
              
              <StatsCard
                title="Proposta Mais Valiosa"
                value={mostValuableProposal ? formatCurrency(mostValuableProposal.totalValue) : '-'}
                description={mostValuableProposal?.clientCompanyName || 'Nenhuma proposta'}
                icon={<Award />}
                className="border-l-4 border-l-yellow-500"
              />
            </>
          )}
        </div>

        {/* Action Alerts */}
        {!proposalsLoading && (
          <div className="mb-8">
            <ActionAlertsCard
              proposals={allProposals}
              proposalsForReview={proposalsForReview}
              currentUserId={user?.id}
              hasReviewRole={hasRole(['analista', 'gerente'])}
            />
          </div>
        )}

        {/* Charts */}
        {!proposalsLoading && filteredProposals.length > 0 && (
          <div className="mb-8">
            <ProposalCharts proposals={filteredProposals} />
          </div>
        )}

        {/* Recent proposals */}
        <Card className="mb-8">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle>Propostas Recentes</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/proposals">Ver todas</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {proposalsLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : (
              <RecentProposalsTable proposals={recentProposals} />
            )}
          </CardContent>
        </Card>

        {/* Proposals awaiting review (only for analysts and managers) */}
        {hasRole(['analista', 'gerente']) && (
          <Card className="mb-8">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle>Propostas Aguardando Revisão</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/proposals">Ver todas</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {reviewLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Skeleton key={i} className="h-8 w-full" />
                  ))}
                </div>
              ) : proposalsForReview && proposalsForReview.length > 0 ? (
                <RecentProposalsTable proposals={proposalsForReview.slice(0, 5)} showReviewButton />
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Nenhuma proposta aguardando revisão
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
};

export default Dashboard;
