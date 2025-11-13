
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UnitOfMeasure } from "@/types";

const unitOptions: { value: UnitOfMeasure; label: string }[] = [
  { value: "M", label: "METRO (M)" },
  { value: "CM", label: "CENTÍMETRO (CM)" },
  { value: "MM", label: "MILÍMETRO (MM)" },
  { value: "KM", label: "QUILÔMETRO (KM)" },
  { value: "KG", label: "QUILOGRAMA (KG)" },
  { value: "G", label: "GRAMA (G)" },
  { value: "T", label: "TONELADA (T)" },
  { value: "MIN", label: "MINUTO (MIN)" },
  { value: "H", label: "HORA (H)" },
  { value: "D", label: "DIA (D)" },
  { value: "SEM", label: "SEMANA (SEM)" },
  { value: "QUINZENAL", label: "QUINZENAL" },
  { value: "MÊS", label: "MÊS" },
  { value: "ANO", label: "ANO" },
  { value: "VB", label: "VERBA (VB)" },
  { value: "VIAGEM", label: "VIAGEM" },
  { value: "UND", label: "UNIDADE (UND)" },
  { value: "CAÇAMBA 5M³", label: "CAÇAMBA 5M³" },
  { value: "BOMBONA 200L", label: "BOMBONA 200L" },
  { value: "CONTENTOR 240L", label: "CONTENTOR 240L" },
  { value: "BOMBONA 100L", label: "BOMBONA 100L" },
  { value: "BOMBONA 50L", label: "BOMBONA 50L" },
  { value: "CONTAINER DE 1,2M³", label: "CONTAINER DE 1,2M³" },
  { value: "CAÇAMBA ROLL ON", label: "CAÇAMBA ROLL ON" },
  { value: "ACIONAMENTO", label: "ACIONAMENTO" },
  { value: "EVENTO", label: "EVENTO" },
  { value: "M²", label: "METRO QUADRADO (M²)" },
  { value: "KM²", label: "QUILÔMETRO QUADRADO (KM²)" },
  { value: "HA", label: "HECTARE (HA)" },
  { value: "M³", label: "METRO CÚBICO (M³)" },
  { value: "L", label: "LITRO (L)" },
  { value: "CJ", label: "CONJUNTO (CJ)" },
  { value: "PC", label: "PEÇA (PC)" },
  { value: "PAR", label: "PAR (PAR)" },
  { value: "M.L", label: "METRO LINEAR (M.L)" },
  { value: "UND/MÊS", label: "UNIDADE/MÊS (UND/MÊS)" },
];

const formSchema = z.object({
  itemName: z.string().min(1, "Nome do item é obrigatório"),
  code: z.string().optional(),
  unitOfMeasure: z.string().min(1, "Unidade de medida é obrigatória"),
});

type FormData = z.infer<typeof formSchema>;

interface ItemBasicInfoPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onNext: (data: { costItemName: string; code: string; unitOfMeasure: UnitOfMeasure }) => void;
}

const ItemBasicInfoPopup = ({ isOpen, onClose, onNext }: ItemBasicInfoPopupProps) => {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      itemName: "",
      code: "",
      unitOfMeasure: "UND",
    },
  });

  const handleSubmit = (data: FormData) => {
    onNext({
      costItemName: data.itemName,
      code: data.code || "",
      unitOfMeasure: data.unitOfMeasure as UnitOfMeasure,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Informações Básicas do Item</DialogTitle>
          <DialogDescription>
            Defina o nome e características do item da proposta
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="itemName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Item *</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Estrutura de concreto armado" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Código (Opcional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: ITEM-001" {...field} />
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
                  <FormLabel>Unidade de Medida *</FormLabel>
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

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit">
                Próximo
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default ItemBasicInfoPopup;
