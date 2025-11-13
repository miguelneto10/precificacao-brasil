import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle, Edit, Calendar } from 'lucide-react';

interface Proposal {
  id: string;
  status: string;
  createdBy: string;
  proposalValidityEnd: string;
}

interface ActionAlertsCardProps {
  proposals: Proposal[];
  proposalsForReview?: Proposal[];
  currentUserId?: string;
  hasReviewRole: boolean;
}

const ActionAlertsCard = ({ 
  proposals, 
  proposalsForReview = [], 
  currentUserId, 
  hasReviewRole 
}: ActionAlertsCardProps) => {
  const myDrafts = proposals.filter(
    p => p.status === 'draft' && p.createdBy === currentUserId
  );

  const expiringProposals = proposals.filter(p => {
    if (p.status === 'won' || p.status === 'lost' || p.status === 'rejected') return false;
    const validityEnd = new Date(p.proposalValidityEnd);
    const daysUntilExpiry = Math.ceil((validityEnd.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 7 && daysUntilExpiry >= 0;
  });

  const hasAlerts = (hasReviewRole && proposalsForReview.length > 0) || 
                     myDrafts.length > 0 || 
                     expiringProposals.length > 0;

  if (!hasAlerts) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ações Pendentes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {hasReviewRole && proposalsForReview.length > 0 && (
          <div className="flex items-start gap-3 p-4 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900 rounded-lg">
            <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-yellow-900 dark:text-yellow-100">
                {proposalsForReview.length} {proposalsForReview.length === 1 ? 'proposta aguardando' : 'propostas aguardando'} sua revisão
              </p>
              <Button size="sm" variant="link" asChild className="h-auto p-0 text-yellow-700 dark:text-yellow-400">
                <Link to="/proposals?status=pending_review">Ver propostas →</Link>
              </Button>
            </div>
          </div>
        )}

        {myDrafts.length > 0 && (
          <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-lg">
            <Edit className="h-5 w-5 text-blue-600 dark:text-blue-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-blue-900 dark:text-blue-100">
                Você tem {myDrafts.length} {myDrafts.length === 1 ? 'rascunho não finalizado' : 'rascunhos não finalizados'}
              </p>
              <Button size="sm" variant="link" asChild className="h-auto p-0 text-blue-700 dark:text-blue-400">
                <Link to="/proposals?status=draft">Continuar edição →</Link>
              </Button>
            </div>
          </div>
        )}

        {expiringProposals.length > 0 && (
          <div className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-lg">
            <Calendar className="h-5 w-5 text-red-600 dark:text-red-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-red-900 dark:text-red-100">
                {expiringProposals.length} {expiringProposals.length === 1 ? 'proposta vence' : 'propostas vencem'} em até 7 dias
              </p>
              <Button size="sm" variant="link" asChild className="h-auto p-0 text-red-700 dark:text-red-400">
                <Link to="/proposals">Ver propostas →</Link>
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ActionAlertsCard;
