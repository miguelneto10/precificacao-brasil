import { supabase } from "@/integrations/supabase/client";
import { CostItem } from "@/types";

export const costItemsService = {
  async getCostItems(): Promise<CostItem[]> {
    const { data, error } = await supabase
      .from("cost_items")
      .select("*")
      .order("name");

    if (error) {
      console.error("Erro ao buscar cost items:", error);
      throw error;
    }

    return (data || []).map((item) => ({
      id: item.id,
      name: item.name,
      unitCost: Number(item.unit_cost),
      unitOfMeasure: item.unit_of_measure as any,
      category: item.category,
      tags: item.tags || [],
      lastUpdated: item.updated_at,
      updatedBy: item.created_by,
    }));
  },

  async createCostItem(
    itemData: Omit<CostItem, "id" | "lastUpdated" | "updatedBy">
  ): Promise<CostItem> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Usuário não autenticado");

    const { data, error } = await supabase
      .from("cost_items")
      .insert({
        name: itemData.name,
        unit_cost: itemData.unitCost,
        unit_of_measure: itemData.unitOfMeasure,
        category: itemData.category,
        tags: itemData.tags,
        created_by: user.id,
      })
      .select()
      .single();

    if (error) {
      console.error("Erro ao criar cost item:", error);
      throw error;
    }

    return {
      id: data.id,
      name: data.name,
      unitCost: Number(data.unit_cost),
      unitOfMeasure: data.unit_of_measure as any,
      category: data.category,
      tags: data.tags || [],
      lastUpdated: data.updated_at,
      updatedBy: data.created_by,
    };
  },

  async updateCostItem(
    id: string,
    itemData: Partial<CostItem>
  ): Promise<CostItem> {
    const updatePayload: any = {};
    
    if (itemData.name !== undefined) updatePayload.name = itemData.name;
    if (itemData.unitCost !== undefined) updatePayload.unit_cost = itemData.unitCost;
    if (itemData.unitOfMeasure !== undefined) updatePayload.unit_of_measure = itemData.unitOfMeasure;
    if (itemData.category !== undefined) updatePayload.category = itemData.category;
    if (itemData.tags !== undefined) updatePayload.tags = itemData.tags;

    const { data, error } = await supabase
      .from("cost_items")
      .update(updatePayload)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("Erro ao atualizar cost item:", error);
      throw error;
    }

    return {
      id: data.id,
      name: data.name,
      unitCost: Number(data.unit_cost),
      unitOfMeasure: data.unit_of_measure as any,
      category: data.category,
      tags: data.tags || [],
      lastUpdated: data.updated_at,
      updatedBy: data.created_by,
    };
  },

  async deleteCostItem(id: string): Promise<void> {
    const { error } = await supabase.from("cost_items").delete().eq("id", id);

    if (error) {
      console.error("Erro ao deletar cost item:", error);
      throw error;
    }
  },
};
