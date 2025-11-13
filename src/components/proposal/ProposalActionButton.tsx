
import { Button } from '@/components/ui/button';
import { Eye, FileSearch } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ProposalStatus } from '@/types';

interface ProposalActionButtonProps {
  proposalId: string;
  status: ProposalStatus;
}

export const ProposalActionButton = ({ proposalId, status }: ProposalActionButtonProps) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (status === 'pending_review') {
      navigate(`/proposals/${proposalId}/review`);
    } else {
      navigate(`/proposals/${proposalId}/view`);
    }
  };

  const isReviewAction = status === 'pending_review';

  return (
    <Button
      variant={isReviewAction ? "default" : "outline"}
      size="sm"
      onClick={handleClick}
      className="flex items-center gap-2"
    >
      {isReviewAction ? (
        <>
          <FileSearch className="h-4 w-4" />
          Revisar
        </>
      ) : (
        <>
          <Eye className="h-4 w-4" />
          Visualizar
        </>
      )}
    </Button>
  );
};
