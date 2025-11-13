import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";

import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ItemElement, ProposalItem, UnitOfMeasure } from "@/types";
import { toast } from "@/hooks/use-toast";
import ItemBasicInfoPopup from "@/components/opportunity/ItemBasicInfoPopup";
import SubItemSelectionPopup from "@/components/opportunity/SubItemSelectionPopup";

const AddOpportunityItem = () => {
  const navigate = useNavigate();
  const [existingItems, setExistingItems] = useState<ProposalItem[]>([]);
  const [isBasicInfoOpen, setIsBasicInfoOpen] = useState(true);
  const [isSubItemsOpen, setIsSubItemsOpen] = useState(false);
  const [elements, setElements] = useState<ItemElement[]>([]);
  const [itemBasicInfo, setItemBasicInfo] = useState({
    costItemName: "",
    code: "",
    unitOfMeasure: "UN" as UnitOfMeasure,
  });
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    // Recuperar itens do localStorage quando o componente montar
    const storedItems = localStorage.getItem('currentProposalItems');
    if (storedItems) {
      try {
        setExistingItems(JSON.parse(storedItems));
      } catch (error) {
        console.error("Erro ao carregar itens armazenados:", error);
        setExistingItems([]);
      }
    }
  }, []);

  // Calcular custo unitário e total do item
  const getItemUnitCost = () => {
    return elements.reduce((total, element) => total + element.totalCost, 0);
  };

  const getItemTotalCost = () => {
    return getItemUnitCost() * quantity;
  };

  // Manipuladores para os popups
  const handleBasicInfoNext = (data: any) => {
    setItemBasicInfo({
      costItemName: data.costItemName,
      code: data.code || "",
      unitOfMeasure: data.unitOfMeasure as UnitOfMeasure,
    });
    setIsBasicInfoOpen(false);
    setIsSubItemsOpen(true);
  };

  const handleSubItemsSave = (selectedElements: ItemElement[]) => {
    setElements(selectedElements);
    setIsSubItemsOpen(false);
  };

  const handleCancel = () => {
    navigate("/proposals/new");
  };

  const handleSaveItem = () => {
    try {
      if (elements.length === 0) {
        toast({
          title: "Aviso",
          description: "É necessário adicionar pelo menos um subitem",
          variant: "destructive",
        });
        setIsSubItemsOpen(true);
        return;
      }

      if (!quantity || quantity <= 0) {
        toast({
          title: "Aviso",
          description: "A quantidade deve ser maior que zero",
          variant: "destructive",
        });
        return;
      }

      const unitCost = getItemUnitCost();
      const totalCost = getItemTotalCost();

      // Criar o item da proposta
      const newItem: ProposalItem = {
        id: uuidv4(),
        costItemId: uuidv4(),
        costItemName: itemBasicInfo.costItemName,
        code: itemBasicInfo.code,
        category: "custom", // Categoria para itens customizados
        unitOfMeasure: itemBasicInfo.unitOfMeasure,
        quantity: quantity,
        unitCost: unitCost,
        totalCost: totalCost,
        elements: elements,
      };

      // Salvar o novo item junto com os itens existentes no localStorage
      const updatedItems = [...existingItems, newItem];
      localStorage.setItem('currentProposalItems', JSON.stringify(updatedItems));

      toast({
        title: "Sucesso",
        description: "Item adicionado à proposta",
      });

      // Retornar para a página de proposta
      navigate("/proposals/new");
    } catch (error) {
      console.error("Erro ao adicionar item:", error);
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao adicionar o item",
        variant: "destructive",
      });
    }
  };

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-6 md:py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold md:text-3xl">Adicionar Item à Proposta</h1>
          <Button variant="outline" onClick={handleCancel}>
            Voltar
          </Button>
        </div>

        <Card className="w-full">
          <CardHeader>
            <CardTitle>Detalhes do Item</CardTitle>
            <CardDescription>
              {elements.length > 0 
                ? "Defina a quantidade do item para adicionar à proposta" 
                : "Siga os passos para adicionar um novo item"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {elements.length > 0 ? (
              <div className="space-y-6">
                <div className="grid gap-4">
                  <div>
                    <p className="font-medium mb-2">Nome do Item</p>
                    <p>{itemBasicInfo.costItemName}</p>
                  </div>
                  
                  {itemBasicInfo.code && (
                    <div>
                      <p className="font-medium mb-2">Código</p>
                      <p>{itemBasicInfo.code}</p>
                    </div>
                  )}
                  
                  <div>
                    <p className="font-medium mb-2">Unidade de Medida</p>
                    <p>{itemBasicInfo.unitOfMeasure}</p>
                  </div>
                  
                  <div>
                    <p className="font-medium mb-2">Subitens ({elements.length})</p>
                    <div className="bg-muted/20 p-4 rounded-md">
                      <div className="space-y-2">
                        {elements.map((element) => (
                          <div key={element.id} className="flex justify-between items-center text-sm">
                            <span>{element.name} ({element.unitOfMeasure})</span>
                            <div className="text-right">
                              <div>Qtd: {element.quantity} x R$ {element.unitCost.toFixed(2)}</div>
                              <div className="font-medium">= R$ {element.totalCost.toFixed(2)}</div>
                            </div>
                          </div>
                        ))}
                        <div className="border-t pt-2 mt-2 flex justify-between font-bold">
                          <span>Custo Unitário do Item:</span>
                          <span>R$ {getItemUnitCost().toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                    <Button 
                      variant="link" 
                      className="p-0 mt-2" 
                      onClick={() => setIsSubItemsOpen(true)}
                    >
                      Editar subitens
                    </Button>
                  </div>
                  
                  <div>
                    <p className="font-medium mb-2">Quantidade *</p>
                    <Input 
                      type="number" 
                      min="0.01" 
                      step="0.01" 
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="max-w-xs"
                    />
                    <p className="text-sm text-muted-foreground mt-1">
                      Quantidade total do item em {itemBasicInfo.unitOfMeasure}
                    </p>
                  </div>

                  <div className="bg-primary/10 p-4 rounded-md">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-lg">Custo Total do Item:</span>
                      <span className="font-bold text-lg text-primary">
                        R$ {getItemTotalCost().toFixed(2)}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {quantity} x R$ {getItemUnitCost().toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="text-muted-foreground">
                  Clique em "Começar" para adicionar um novo item à proposta
                </p>
                <Button 
                  className="mt-4" 
                  onClick={() => setIsBasicInfoOpen(true)}
                >
                  Começar
                </Button>
              </div>
            )}
          </CardContent>
          
          {elements.length > 0 && (
            <CardFooter className="flex justify-between">
              <Button
                variant="outline"
                onClick={handleCancel}
              >
                Cancelar
              </Button>
              <Button 
                onClick={handleSaveItem}
              >
                Adicionar à Proposta
              </Button>
            </CardFooter>
          )}
        </Card>
      </div>
      
      {/* Popups */}
      <ItemBasicInfoPopup 
        isOpen={isBasicInfoOpen}
        onClose={() => {
          setIsBasicInfoOpen(false);
          if (elements.length === 0) {
            handleCancel();
          }
        }}
        onNext={handleBasicInfoNext}
      />
      
      <SubItemSelectionPopup 
        isOpen={isSubItemsOpen}
        onClose={() => setIsSubItemsOpen(false)}
        onSave={handleSubItemsSave}
        unitOfMeasure={itemBasicInfo.unitOfMeasure}
      />
    </MainLayout>
  );
};

export default AddOpportunityItem;
