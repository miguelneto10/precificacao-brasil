
import { useState, useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { v4 as uuidv4 } from "uuid";
import { Search } from "lucide-react";
import { ItemElement, UnitOfMeasure, CostItem } from "@/types";
import { costItemsService } from "@/services/costItemsService";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "@/hooks/use-toast";

interface SubItemSelectionPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (elements: ItemElement[]) => void;
  unitOfMeasure: string;
}

interface SubItemWithQuantity {
  id: string;
  name: string;
  unitOfMeasure: UnitOfMeasure;
  unitCost: number;
  category: string;
  quantity: number;
  selected: boolean;
}

const SubItemSelectionPopup = ({ isOpen, onClose, onSave, unitOfMeasure }: SubItemSelectionPopupProps) => {
  const { data: costItems = [], isLoading } = useQuery<CostItem[]>({
    queryKey: ['costItems'],
    queryFn: costItemsService.getCostItems,
  });

  const [subItems, setSubItems] = useState<SubItemWithQuantity[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Atualizar subitens quando os dados carregarem
  useEffect(() => {
    if (costItems.length > 0) {
      setSubItems(
        costItems.map(item => ({
          id: item.id,
          name: item.name,
          unitOfMeasure: item.unitOfMeasure,
          unitCost: item.unitCost,
          category: item.category,
          quantity: 1,
          selected: false,
        }))
      );
    }
  }, [costItems]);

  const handleQuantityChange = (id: string, quantity: number) => {
    setSubItems(prev => 
      prev.map(item => 
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const handleToggleSelect = (id: string) => {
    setSubItems(prev => 
      prev.map(item => 
        item.id === id ? { ...item, selected: !item.selected } : item
      )
    );
  };

  const handleSave = () => {
    const selectedItems = subItems.filter(item => item.selected);
    
    if (selectedItems.length === 0) {
      toast({
        title: "Seleção vazia",
        description: "Selecione pelo menos um subitem para continuar",
        variant: "destructive",
      });
      return;
    }
    
    // Converter os subitens selecionados para o formato de elementos
    const elements: ItemElement[] = selectedItems.map(item => ({
      id: uuidv4(),
      name: item.name,
      quantity: item.quantity,
      type: item.category === "Mão de Obra" ? "labor" : "material",
      unitCost: item.unitCost,
      totalCost: item.quantity * item.unitCost,
      unitOfMeasure: item.unitOfMeasure,
    }));
    
    onSave(elements);
  };

  const getTotalCost = () => {
    return subItems
      .filter(item => item.selected)
      .reduce((total, item) => total + (item.quantity * item.unitCost), 0);
  };

  const filteredSubItems = useMemo(() => {
    if (!searchTerm.trim()) return subItems;
    
    const lowerSearch = searchTerm.toLowerCase();
    return subItems.filter(item => 
      item.name.toLowerCase().includes(lowerSearch) ||
      item.category.toLowerCase().includes(lowerSearch)
    );
  }, [subItems, searchTerm]);

  if (isLoading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Carregando...</DialogTitle>
          </DialogHeader>
          <div className="py-8 text-center">
            <p>Carregando itens da base de custos...</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] lg:max-w-[1200px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Seleção de Subitens</DialogTitle>
          <DialogDescription>
            Selecione os subitens da base de custos e defina suas quantidades para a unidade de medida {unitOfMeasure}
          </DialogDescription>
        </DialogHeader>
        
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar subitens..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-[50vh] w-full">
            <div className="min-w-full">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px] sticky left-0 bg-background z-10">Sel.</TableHead>
                    <TableHead className="min-w-[250px]">Nome</TableHead>
                    <TableHead className="min-w-[150px]">Categoria</TableHead>
                    <TableHead className="w-[80px]">UN</TableHead>
                    <TableHead className="text-right w-[110px]">Custo Unit.</TableHead>
                    <TableHead className="w-[100px]">Qtd.</TableHead>
                    <TableHead className="text-right w-[110px]">Total</TableHead>
                  </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSubItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  Nenhum subitem encontrado
                </TableCell>
              </TableRow>
            ) : (
              filteredSubItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="sticky left-0 bg-background z-10">
                        <Checkbox 
                          checked={item.selected}
                          onCheckedChange={() => handleToggleSelect(item.id)}
                        />
                      </TableCell>
                      <TableCell className="min-w-[250px]">
                        <div className="max-w-[250px] truncate" title={item.name}>
                          {item.name}
                        </div>
                      </TableCell>
                      <TableCell className="min-w-[150px]">
                        <div className="max-w-[150px] truncate" title={item.category}>
                          {item.category}
                        </div>
                      </TableCell>
                      <TableCell className="w-[80px] text-sm">{item.unitOfMeasure}</TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        R$ {item.unitCost.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Input 
                          type="number" 
                          min="0.01" 
                          step="0.01"
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item.id, Number(e.target.value))}
                          disabled={!item.selected}
                          className="w-[90px]"
                        />
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        R$ {(item.quantity * item.unitCost).toFixed(2)}
                      </TableCell>
              </TableRow>
              ))
            )}
          </TableBody>
              </Table>
            </div>
          </ScrollArea>

          <div className="mt-4 pt-4 border-t flex justify-between items-center text-sm">
            <Label>Subitens selecionados: {subItems.filter(item => item.selected).length}</Label>
            <Label className="font-bold text-lg">Total: R$ {getTotalCost().toFixed(2)}</Label>
          </div>
        </div>

        <DialogFooter className="mt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="button" onClick={handleSave}>
            Salvar Subitens
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SubItemSelectionPopup;
