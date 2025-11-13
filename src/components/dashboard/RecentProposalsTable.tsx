import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronUp, ChevronDown, Eye, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Proposal {
  id: string;
  proposalNumber: string;
  clientCompanyName: string;
  status: string;
  totalValue: number;
  createdAt: string;
  proposalValidityEnd: string;
}

interface RecentProposalsTableProps {
  proposals: Proposal[];
  showReviewButton?: boolean;
}

const statusMap: Record<string, { label: string; className: string }> = {
  draft: { label: 'Rascunho', className: 'bg-gray-100 text-gray-800' },
  pending_review: { label: 'Pendente', className: 'bg-yellow-100 text-yellow-800' },
  in_review: { label: 'Em Revisão', className: 'bg-blue-100 text-blue-800' },
  approved: { label: 'Aprovada', className: 'bg-green-100 text-green-800' },
  rejected: { label: 'Rejeitada', className: 'bg-red-100 text-red-800' },
  won: { label: 'Ganha', className: 'bg-emerald-100 text-emerald-800' },
  lost: { label: 'Perdida', className: 'bg-rose-100 text-rose-800' },
};

type SortConfig = {
  key: keyof Proposal | null;
  direction: 'asc' | 'desc';
};

const RecentProposalsTable: React.FC<RecentProposalsTableProps> = ({ 
  proposals, 
  showReviewButton = false 
}) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: null, direction: 'asc' });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const isExpiringSoon = (validityEnd: string) => {
    const daysUntilExpiry = Math.ceil(
      (new Date(validityEnd).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );
    return daysUntilExpiry <= 7 && daysUntilExpiry >= 0;
  };

  const handleSort = (key: keyof Proposal) => {
    setSortConfig({
      key,
      direction: sortConfig.key === key && sortConfig.direction === 'asc' ? 'desc' : 'asc',
    });
  };

  const getSortIcon = (key: keyof Proposal) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === 'asc' ? (
      <ChevronUp className="inline ml-1 h-4 w-4" />
    ) : (
      <ChevronDown className="inline ml-1 h-4 w-4" />
    );
  };

  const sortedProposals = [...proposals].sort((a, b) => {
    if (!sortConfig.key) return 0;

    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];

    if (aValue === bValue) return 0;

    const comparison = aValue > bValue ? 1 : -1;
    return sortConfig.direction === 'asc' ? comparison : -comparison;
  });

  if (proposals.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Nenhuma proposta encontrada.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead 
              onClick={() => handleSort('proposalNumber')} 
              className="cursor-pointer hover:bg-muted"
            >
              <div className="flex items-center">
                <FileText className="h-4 w-4 mr-2" />
                Nº Proposta
                {getSortIcon('proposalNumber')}
              </div>
            </TableHead>
            <TableHead 
              onClick={() => handleSort('clientCompanyName')} 
              className="cursor-pointer hover:bg-muted"
            >
              Cliente {getSortIcon('clientCompanyName')}
            </TableHead>
            <TableHead 
              onClick={() => handleSort('status')} 
              className="cursor-pointer hover:bg-muted"
            >
              Status {getSortIcon('status')}
            </TableHead>
            <TableHead 
              onClick={() => handleSort('totalValue')} 
              className="cursor-pointer hover:bg-muted text-right"
            >
              Valor {getSortIcon('totalValue')}
            </TableHead>
            <TableHead 
              onClick={() => handleSort('createdAt')} 
              className="cursor-pointer hover:bg-muted"
            >
              Data {getSortIcon('createdAt')}
            </TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedProposals.map((proposal) => {
            const statusInfo = statusMap[proposal.status] || statusMap.draft;
            const expiringSoon = isExpiringSoon(proposal.proposalValidityEnd);

            return (
              <TableRow
                key={proposal.id}
                className={cn(
                  expiringSoon && 'bg-red-50 dark:bg-red-950/10 border-l-4 border-l-red-500'
                )}
              >
                <TableCell className="font-medium">{proposal.proposalNumber}</TableCell>
                <TableCell>{proposal.clientCompanyName}</TableCell>
                <TableCell>
                  <Badge className={statusInfo.className}>
                    {statusInfo.label}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatCurrency(proposal.totalValue)}
                </TableCell>
                <TableCell>{formatDate(proposal.createdAt)}</TableCell>
                <TableCell className="text-right">
                  {showReviewButton && proposal.status === 'pending_review' ? (
                    <Button size="sm" asChild>
                      <Link to={`/proposals/${proposal.id}/review`}>Revisar</Link>
                    </Button>
                  ) : (
                    <Button size="sm" variant="ghost" asChild>
                      <Link to={`/proposals/${proposal.id}`}>
                        <Eye className="h-4 w-4 mr-1" />
                        Ver
                      </Link>
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};

export default RecentProposalsTable;
