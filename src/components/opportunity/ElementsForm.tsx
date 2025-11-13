
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ItemElement, UnitOfMeasure } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { formatCurrency } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Trash } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const unitOptions: { value: UnitOfMeasure; label: string }[] = [
  { value: "UN", label: "Unidade (UN)" },
  { value: "LS", label: "Lump Sum (LS)" },
  { value: "SY", label: "Square Yard (SY)" },
  { value: "LF", label: "Linear Foot (LF)" },
  { value: "TON", label: "Tonelada (TON)" },
  { value: "M", label: "Metro (M)" },
  { value: "M2", label: "Metro Quadrado (M2)" },
  { value: "M3", label: "Metro Cúbico (M3)" },
  { value: "KG", label: "Quilograma (KG)" },
  { value: "HR", label: "Hora (HR)" },
];

const elementFormSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  quantity: z.coerce.number().min(0.01, "Quantidade deve ser maior que 0"),
  unitCost: z.coerce.number().min(0, "Custo unitário deve ser maior ou igual a 0"),
  type: z.enum(["material", "labor", "equipment", "other"], {
    required_error: "Selecione um tipo de elemento",
  }),
  unitOfMeasure: z.enum(["UN", "LS", "SY", "LF", "TON", "M", "M2", "M3", "KG", "HR"]),
});

type ElementFormValues = z.infer<typeof elementFormSchema>;

interface ElementsFormProps {
  elements: ItemElement[];
  setElements: React.Dispatch<React.SetStateAction<ItemElement[]>>;
  unitOfMeasure: string;
}

export default function ElementsForm({ elements, setElements, unitOfMeasure }: ElementsFormProps) {
  const form = useForm<ElementFormValues>({
    resolver: zodResolver(elementFormSchema),
    defaultValues: {
      name: "",
      quantity: 1,
      unitCost: 0,
      type: "material",
      unitOfMeasure: "UN",
    },
  });

  const addElement = (data: ElementFormValues) => {
    const newElement: ItemElement = {
      id: `element-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      name: data.name,
      quantity: data.quantity,
      unitCost: data.unitCost,
      totalCost: data.quantity * data.unitCost,
      type: data.type,
      unitOfMeasure: data.unitOfMeasure,
    };

    setElements((prev) => [...prev, newElement]);
    toast({
      title: "Elemento adicionado",
      description: `${newElement.name} foi adicionado à lista de elementos`,
    });

    form.reset();
  };

  const removeElement = (id: string) => {
    setElements((prev) => prev.filter((element) => element.id !== id));
    toast({
      title: "Elemento removido",
      description: "O elemento foi removido da lista",
    });
  };

  const getTotalCost = () => {
    return elements.reduce((total, element) => total + element.totalCost, 0);
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "material": return "Material";
      case "labor": return "Mão de Obra";
      case "equipment": return "Equipamento";
      case "other": return "Outro";
      default: return type;
    }
  };

  const getTypeColorClass = (type: string) => {
    switch (type) {
      case "material": return "bg-blue-100 text-blue-800";
      case "labor": return "bg-green-100 text-green-800";
      case "equipment": return "bg-amber-100 text-amber-800";
      case "other": return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Elementos do Item</h3>
        <Badge variant="outline">
          Unidade de Medida: {unitOfMeasure}
        </Badge>
      </div>
      
      <Form {...form}>
        <form onSubmit={form.handleSubmit(addElement)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Elemento</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Nome do elemento" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="material">Material</SelectItem>
                      <SelectItem value="labor">Mão de Obra</SelectItem>
                      <SelectItem value="equipment">Equipamento</SelectItem>
                      <SelectItem value="other">Outro</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantidade</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" min="0.01" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="unitCost"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Custo Unitário (R$)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" min="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="unitOfMeasure"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Unidade de Medida</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a unidade" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {unitOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <Button type="submit" className="w-full">
            <Plus className="mr-2 h-4 w-4" /> Adicionar Elemento
          </Button>
        </form>
      </Form>

      {elements.length > 0 ? (
        <div>
          <h3 className="text-lg font-medium mb-2">Elementos do Item ({elements.length})</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>UN</TableHead>
                <TableHead className="text-right">Quantidade</TableHead>
                <TableHead className="text-right">Custo Unitário</TableHead>
                <TableHead className="text-right">Custo Total</TableHead>
                <TableHead className="text-right w-[80px]">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {elements.map((element) => (
                <TableRow key={element.id}>
                  <TableCell>{element.name}</TableCell>
                  <TableCell>
                    <Badge className={getTypeColorClass(element.type)}>
                      {getTypeLabel(element.type)}
                    </Badge>
                  </TableCell>
                  <TableCell>{element.unitOfMeasure}</TableCell>
                  <TableCell className="text-right">{element.quantity}</TableCell>
                  <TableCell className="text-right">{formatCurrency(element.unitCost)}</TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(element.totalCost)}</TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => removeElement(element.id)}
                      className="h-8 w-8 p-0"
                    >
                      <Trash className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={5} className="text-right font-bold">Total:</TableCell>
                <TableCell className="text-right font-bold">{formatCurrency(getTotalCost())}</TableCell>
                <TableCell></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      ) : (
        <div className="text-center py-6 bg-muted/20 rounded-md">
          <p className="text-muted-foreground">
            Nenhum elemento adicionado. Adicione elementos para compor este item.
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Os elementos precisam estar relacionados à unidade de medida: {unitOfMeasure}
          </p>
        </div>
      )}
    </div>
  );
}
