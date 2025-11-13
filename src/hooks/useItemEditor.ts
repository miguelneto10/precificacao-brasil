
import { useState } from 'react';
import { ProposalItem } from '@/types';

export const useItemEditor = () => {
  const [editingItem, setEditingItem] = useState<ProposalItem | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const startEditing = (item: ProposalItem) => {
    setEditingItem(item);
    setIsEditDialogOpen(true);
  };

  const stopEditing = () => {
    setEditingItem(null);
    setIsEditDialogOpen(false);
  };

  return {
    editingItem,
    isEditDialogOpen,
    startEditing,
    stopEditing,
    setIsEditDialogOpen
  };
};
