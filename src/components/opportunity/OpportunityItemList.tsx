import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash, Edit } from "lucide-react";
import { ProposalItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/hooks/use-toast";
import { ItemEditDialog } from "./ItemEditDialog";
import { useItemEditor } from "@/hooks/useItemEditor";

interface OpportunityItemListProps {
  items: ProposalItem[];
  setItems: React.Dispatch<React.SetStateAction<ProposalItem[]>>;
  readonly?: boolean;
  onEditItem?: (item: ProposalItem) => void;
}

const OpportunityItemList = ({ items, setItems, readonly = false, onEditItem }: OpportunityItemListProps) => {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const { editingItem, isEditDialogOpen, startEditing, stopEditing } = useItemEditor();

  const removeItem = (id: string) => {
    if (readonly) return;
    setItems((prevItems) => prevItems.filter((item) => item.id !== id));
    setSelectedItems((prev) => prev.filter((itemId) => itemId !== id));
  };

  const removeSelectedItems = () => {
    if (readonly || selectedItems.length === 0) return;
    
    setItems((prevItems) => 
      prevItems.filter((item) => !selectedItems.includes(item.id))
    );
    
    toast({
      title: `${selectedItems.length} ${selectedItems.length > 1 ? 'itens removidos' : 'item removido'}`,
      description: "Os itens selecionados foram removidos da proposta",
    });
    
    setSelectedItems([]);
  };

  const toggleSelectItem = (id: string) => {
    if (readonly) return;
    setSelectedItems((prev) => 
      prev.includes(id) 
        ? prev.filter((itemId) => itemId !== id) 
        : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (readonly) return;
    if (selectedItems.length === items.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(items.map(item => item.id));
    }
  };

  const getTotalValue = () => {
    return items.reduce((total, item) => total + (item.totalCost || 0), 0);
  };

  const handleEditItem = (item: ProposalItem) => {
    if (onEditItem) {
      onEditItem(item);
    } else {
      startEditing(item);
    }
  };

  const handleSaveItem = (updatedItem: ProposalItem) => {
    setItems(prevItems => 
      prevItems.map(item => 
        item.id === updatedItem.id ? updatedItem : item
      )
    );
  };

  const formatCurrency = (value: number | undefined) => {
    return `R$ ${(value || 0).toFixed(2)}`;
  };

  if (items.length === 0) {
    return (
      <div className="py-10 text-center bg-muted/20 rounded-md">
        <p className="text-muted-foreground">
          Nenhum item adicionado. Clique em "Adicionar Item" para começar.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!readonly && selectedItems.length > 0 && (
        <div className="flex justify-between items-center bg-muted/30 p-2 rounded-md">
          <span className="text-sm">
            {selectedItems.length} {selectedItems.length > 1 ? 'itens selecionados' : 'item selecionado'}
          </span>
          <Button 
            variant="destructive" 
            size="sm" 
            onClick={removeSelectedItems}
            className="h-8"
          >
            <Trash className="h-4 w-4 mr-1" /> Remover Selecionados
          </Button>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b">
              {!readonly && (
                <th className="py-3 px-2 w-10">
                  <Checkbox 
                    checked={items.length > 0 && selectedItems.length === items.length}
                    onCheckedChange={toggleSelectAll}
                  />
                </th>
              )}
              <th className="text-left py-3 px-2">Código</th>
              <th className="text-left py-3 px-2">Item</th>
              <th className="text-center py-3 px-2">UN</th>
              <th className="text-right py-3 px-2">Quantidade</th>
              <th className="text-right py-3 px-2">Custo Unit.</th>
              <th className="text-right py-3 px-2">Custo Total</th>
              <th className="text-center py-3 px-2">Subitens</th>
              {!readonly && <th className="text-right py-3 px-2">Ações</th>}
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {items.map((item) => (
                <motion.tr
                  key={item.id}
                  className={`border-b hover:bg-muted/50 ${
                    selectedItems.includes(item.id) ? "bg-muted/30" : ""
                  }`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  {!readonly && (
                    <td className="py-3 px-2">
                      <Checkbox 
                        checked={selectedItems.includes(item.id)}
                        onCheckedChange={() => toggleSelectItem(item.id)}
                      />
                    </td>
                  )}
                  <td className="py-3 px-2">{item.code || "-"}</td>
                  <td className="py-3 px-2">
                    <div>
                      <div>{item.costItemName}</div>
                      {item.description && item.description !== item.costItemName && (
                        <div className="text-xs text-muted-foreground">{item.description}</div>
                      )}
                    </div>
                  </td>
                  <td className="text-center py-3 px-2">{item.unitOfMeasure}</td>
                  <td className="text-right py-3 px-2">{item.quantity || 0}</td>
                  <td className="text-right py-3 px-2">{formatCurrency(item.unitCost)}</td>
                  <td className="text-right py-3 px-2 font-medium">{formatCurrency(item.totalCost)}</td>
                  <td className="text-center py-3 px-2">
                    {item.elements ? item.elements.length : 0}
                  </td>
                  {!readonly && (
                    <td className="text-right py-3 px-2">
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-blue-500 hover:text-blue-600 hover:bg-blue-50"
                          onClick={() => handleEditItem(item)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                          onClick={() => removeItem(item.id)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  )}
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
          <tfoot>
            <tr className="bg-primary/10">
              <td colSpan={readonly ? 6 : 7} className="text-right py-4 px-2 font-bold">
                Total da Proposta:
              </td>
              <td className="text-right py-4 px-2 font-bold text-primary">
                {formatCurrency(getTotalValue())}
              </td>
              <td className="text-center py-4 px-2 font-bold">
                {items.length} {items.length === 1 ? 'item' : 'itens'}
              </td>
              {!readonly && <td></td>}
            </tr>
          </tfoot>
        </table>
      </div>

      <ItemEditDialog
        item={editingItem}
        isOpen={isEditDialogOpen}
        onClose={stopEditing}
        onSave={handleSaveItem}
      />
    </div>
  );
};

export default OpportunityItemList;
