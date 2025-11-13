
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ProposalItem, UnitOfMeasure } from '@/types';
import { toast } from '@/hooks/use-toast';

interface ItemEditDialogProps {
  item: ProposalItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedItem: ProposalItem) => void;
}

const UNITS: UnitOfMeasure[] = [
  'M', 'CM', 'MM', 'KM', 'KG', 'G', 'T', 
  'MIN', 'H', 'D', 'SEM', 'QUINZENAL', 'MÊS', 'ANO',
  'VB', 'VIAGEM', 'UND', 'ACIONAMENTO', 'EVENTO',
  'CAÇAMBA 5M³', 'BOMBONA 200L', 'CONTENTOR 240L', 
  'BOMBONA 100L', 'BOMBONA 50L', 'CONTAINER DE 1,2M³', 
  'CAÇAMBA ROLL ON', 'M²', 'KM²', 'HA', 'M³', 'L', 
  'CJ', 'PC', 'PAR', 'M.L', 'UND/MÊS'
];

export const ItemEditDialog = ({ item, isOpen, onClose, onSave }: ItemEditDialogProps) => {
  const [formData, setFormData] = useState<Partial<ProposalItem>>({});

  useEffect(() => {
    if (item) {
      setFormData(item);
    }
  }, [item]);

  const handleSave = () => {
    if (!item || !formData.costItemName || !formData.quantity || !formData.unitCost) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive",
      });
      return;
    }

    const updatedItem: ProposalItem = {
      ...item,
      ...formData,
      totalCost: (formData.quantity || 0) * (formData.unitCost || 0),
    };

    onSave(updatedItem);
    onClose();
    toast({
      title: "Sucesso",
      description: "Item atualizado com sucesso",
    });
  };

  const handleInputChange = (field: keyof ProposalItem, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (!item) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Editar Item</DialogTitle>
          <DialogDescription>
            Faça as alterações necessárias no item da proposta.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="code">Código</Label>
              <Input
                id="code"
                value={formData.code || ''}
                onChange={(e) => handleInputChange('code', e.target.value)}
                placeholder="Código do item"
              />
            </div>
            <div>
              <Label htmlFor="category">Categoria</Label>
              <Input
                id="category"
                value={formData.category || ''}
                onChange={(e) => handleInputChange('category', e.target.value)}
                placeholder="Categoria"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="name">Nome do Item *</Label>
            <Input
              id="name"
              value={formData.costItemName || ''}
              onChange={(e) => handleInputChange('costItemName', e.target.value)}
              placeholder="Nome do item"
              required
            />
          </div>

          <div>
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={formData.description || ''}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Descrição detalhada do item"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="quantity">Quantidade *</Label>
              <Input
                id="quantity"
                type="number"
                value={formData.quantity || 0}
                onChange={(e) => handleInputChange('quantity', parseFloat(e.target.value) || 0)}
                min="0"
                step="0.01"
                required
              />
            </div>
            <div>
              <Label htmlFor="unit">Unidade *</Label>
              <Select 
                value={formData.unitOfMeasure || 'UN'} 
                onValueChange={(value) => handleInputChange('unitOfMeasure', value as UnitOfMeasure)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {UNITS.map((unit) => (
                    <SelectItem key={unit} value={unit}>
                      {unit}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="unitCost">Custo Unitário *</Label>
              <Input
                id="unitCost"
                type="number"
                value={formData.unitCost || 0}
                onChange={(e) => handleInputChange('unitCost', parseFloat(e.target.value) || 0)}
                min="0"
                step="0.01"
                required
              />
            </div>
          </div>

          <div>
            <Label>Custo Total</Label>
            <div className="p-2 bg-muted rounded">
              R$ {((formData.quantity || 0) * (formData.unitCost || 0)).toFixed(2)}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>
            Salvar Alterações
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
