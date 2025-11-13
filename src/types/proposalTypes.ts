
export interface ProposalStatus {
  draft: 'draft';
  pending_review: 'pending_review';
  in_review: 'in_review';
  approved: 'approved';
  rejected: 'rejected';
}

export interface ItemApprovalStatus {
  pending: 'pending';
  approved: 'approved';
  rejected: 'rejected';
}

export interface ProposalNotification {
  id: string;
  proposalId: string;
  message: string;
  type: 'status_change' | 'review_request' | 'approval' | 'rejection';
  timestamp: string;
  read: boolean;
}

export interface ReviewComment {
  id: string;
  itemId: string;
  comment: string;
  reviewer: string;
  timestamp: string;
}
