
import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CostItem, UnitOfMeasure } from "@/types";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

const categories = [
  "Consultoria",
  "Análise",
  "Planejamento",
  "Execução",
  "Documentação",
  "Treinamento",
  "Auditoria",
  "Monitoramento",
];

const unitOptions: { value: UnitOfMeasure; label: string }[] = [
  { value: "M", label: "Metro (M)" },
  { value: "CM", label: "Centímetro (CM)" },
  { value: "MM", label: "Milímetro (MM)" },
  { value: "KM", label: "Quilômetro (KM)" },
  { value: "KG", label: "Quilograma (KG)" },
  { value: "G", label: "Grama (G)" },
  { value: "T", label: "Tonelada (T)" },
  { value: "MIN", label: "Minuto (MIN)" },
  { value: "H", label: "Hora (H)" },
  { value: "D", label: "Dia (D)" },
  { value: "SEM", label: "Semana (SEM)" },
  { value: "QUINZENAL", label: "Quinzena (QUINZENAL)" },
  { value: "MÊS", label: "Mês (MÊS)" },
  { value: "ANO", label: "Ano (ANO)" },
  { value: "VB", label: "Verba (VB)" },
  { value: "VIAGEM", label: "Viagem (VIAGEM)" },
  { value: "UND", label: "Unidade (UND)" },
  { value: "CAÇAMBA 5M³", label: "Caçamba 5M³" },
  { value: "BOMBONA 200L", label: "Bombona 200L" },
  { value: "CONTENTOR 240L", label: "Contentor 240L" },
  { value: "BOMBONA 100L", label: "Bombona 100L" },
  { value: "BOMBONA 50L", label: "Bombona 50L" },
  { value: "CONTAINER DE 1,2M³", label: "Container de 1,2M³" },
  { value: "CAÇAMBA ROLL ON", label: "Caçamba Roll On" },
  { value: "ACIONAMENTO", label: "Acionamento" },
  { value: "EVENTO", label: "Evento" },
  { value: "M²", label: "Metro Quadrado (M²)" },
  { value: "KM²", label: "Quilômetro Quadrado (KM²)" },
  { value: "HA", label: "Hectare (HA)" },
  { value: "M³", label: "Metro Cúbico (M³)" },
  { value: "L", label: "Litro (L)" },
  { value: "CJ", label: "Conjunto (CJ)" },
  { value: "PC", label: "Peça (PC)" },
  { value: "PAR", label: "Par (PAR)" },
  { value: "M.L", label: "Metro Linear (M.L)" },
  { value: "UND/MÊS", label: "Unidade/Mês (UND/MÊS)" },
];

const formSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  unitCost: z.number().min(0, "Custo deve ser maior ou igual a zero"),
  category: z.string().min(1, "Categoria é obrigatória"),
  unitOfMeasure: z.string().min(1, "Unidade de medida é obrigatória"),
  tags: z.array(z.string()).default([]),
});

type FormData = z.infer<typeof formSchema>;

interface CostItemFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<CostItem, 'id' | 'lastUpdated' | 'updatedBy'>) => void;
  editingItem?: CostItem | null;
  isLoading?: boolean;
}

const CostItemFormDialog = ({
  isOpen,
  onClose,
  onSubmit,
  editingItem,
  isLoading = false,
}: CostItemFormDialogProps) => {
  const [newTag, setNewTag] = useState("");

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      unitCost: 0,
      category: "",
      unitOfMeasure: "UND",
      tags: [],
    },
  });

  const { watch, setValue } = form;
  const tags = watch("tags");

  useEffect(() => {
    if (editingItem) {
      form.reset({
        name: editingItem.name,
        unitCost: editingItem.unitCost,
        category: editingItem.category,
        unitOfMeasure: editingItem.unitOfMeasure,
        tags: editingItem.tags,
      });
    } else {
      form.reset({
        name: "",
        unitCost: 0,
        category: "",
        unitOfMeasure: "UND",
        tags: [],
      });
    }
  }, [editingItem, form]);

  const handleSubmit = (data: FormData) => {
    onSubmit({
      name: data.name,
      unitCost: data.unitCost,
      category: data.category,
      unitOfMeasure: data.unitOfMeasure as UnitOfMeasure,
      tags: data.tags,
    });
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setValue("tags", [...tags, newTag.trim()]);
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setValue("tags", tags.filter(tag => tag !== tagToRemove));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addTag();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {editingItem ? "Editar Item de Custo" : "Novo Item de Custo"}
          </DialogTitle>
          <DialogDescription>
            {editingItem 
              ? "Altere as informações do item de custo"
              : "Preencha as informações para criar um novo item de custo"
            }
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Item</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Consultoria Ambiental" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoria</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma categoria" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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

            <FormField
              control={form.control}
              name="unitCost"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Custo Unitário (R$)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0,00"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-2">
              <Label>Tags</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Digite uma tag"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={handleKeyPress}
                />
                <Button type="button" onClick={addTag} variant="outline">
                  Adicionar
                </Button>
              </div>
              {tags.length > 0 && (
                <div className="flex gap-1 flex-wrap">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="gap-1">
                      {tag}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => removeTag(tag)}
                      />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Salvando..." : (editingItem ? "Atualizar" : "Criar")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default CostItemFormDialog;
