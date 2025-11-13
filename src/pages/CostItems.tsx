
import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Edit, Trash2, Search, Download, Upload } from "lucide-react";
import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { costItemsService } from "@/services/costItemsService";
import { CostItem } from "@/types";
import CostItemFormDialog from "@/components/cost-items/CostItemFormDialog";
import { exportCostItemsToExcel, importCostItemsFromExcel } from "@/utils/costItemsExcel";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";

const CostItems = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CostItem | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showProgressDialog, setShowProgressDialog] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importStatus, setImportStatus] = useState("");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const queryClient = useQueryClient();

  const { data: costItems = [], isLoading, error } = useQuery<CostItem[]>({
    queryKey: ['costItems'],
    queryFn: costItemsService.getCostItems,
  });

  const createMutation = useMutation({
    mutationFn: costItemsService.createCostItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['costItems'] });
      toast({
        title: "Item criado",
        description: "Item de custo criado com sucesso!",
      });
      setIsDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao criar item de custo.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CostItem> }) => 
      costItemsService.updateCostItem(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['costItems'] });
      toast({
        title: "Item atualizado",
        description: "Item de custo atualizado com sucesso!",
      });
      setIsDialogOpen(false);
      setEditingItem(null);
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao atualizar item de custo.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: costItemsService.deleteCostItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['costItems'] });
      toast({
        title: "Item excluído",
        description: "Item de custo excluído com sucesso!",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao excluir item de custo.",
        variant: "destructive",
      });
    },
  });

  const handleCreateItem = (data: Omit<CostItem, 'id' | 'lastUpdated' | 'updatedBy'>) => {
    createMutation.mutate(data);
  };

  const handleUpdateItem = (data: Omit<CostItem, 'id' | 'lastUpdated' | 'updatedBy'>) => {
    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data });
    }
  };

  const handleDeleteItem = (id: string) => {
    if (confirm("Tem certeza que deseja excluir este item?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleEditItem = (item: CostItem) => {
    setEditingItem(item);
    setIsDialogOpen(true);
  };

  const handleNewItem = () => {
    setEditingItem(null);
    setIsDialogOpen(true);
  };

  const handleExport = () => {
    exportCostItemsToExcel(costItems);
    toast({
      title: "Exportação concluída",
      description: "Itens de custo exportados com sucesso!",
    });
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      console.log('Nenhum arquivo selecionado');
      return;
    }

    console.log('Arquivo selecionado:', file.name);
    setPendingFile(file);
    setShowDeleteConfirm(true);
  };

  const processImport = async (deleteExisting: boolean) => {
    if (!pendingFile) return;

    setShowDeleteConfirm(false);
    setShowProgressDialog(true);
    setImportProgress(0);
    setImportStatus("Lendo arquivo...");

    try {
      const importedItems = await importCostItemsFromExcel(pendingFile);
      
      console.log('Itens importados do Excel:', importedItems);
      
      if (importedItems.length === 0) {
        setShowProgressDialog(false);
        toast({
          title: "Nenhum item encontrado",
          description: "O arquivo não contém itens válidos para importar.",
          variant: "destructive",
        });
        setPendingFile(null);
        return;
      }

      // Apagar itens existentes se solicitado
      if (deleteExisting) {
        setImportStatus("Apagando itens existentes...");
        const deletePromises = costItems.map(item => costItemsService.deleteCostItem(item.id));
        await Promise.all(deletePromises);
      }

      // Criar todos os itens importados
      let successCount = 0;
      let errorCount = 0;
      const totalItems = importedItems.length;
      
      for (let i = 0; i < importedItems.length; i++) {
        const item = importedItems[i];
        try {
          setImportStatus(`Importando item ${i + 1} de ${totalItems}...`);
          setImportProgress(((i + 1) / totalItems) * 100);
          
          console.log('Tentando criar item:', item);
          await costItemsService.createCostItem(item);
          successCount++;
          console.log('Item criado com sucesso');
        } catch (error) {
          console.error('Erro ao importar item:', error);
          errorCount++;
        }
      }

      console.log(`Importação finalizada: ${successCount} sucesso, ${errorCount} erros`);

      setImportStatus("Finalizando...");
      await queryClient.invalidateQueries({ queryKey: ['costItems'] });
      
      setShowProgressDialog(false);
      
      toast({
        title: "Importação concluída",
        description: `${successCount} item(ns) importado(s) com sucesso!${errorCount > 0 ? ` ${errorCount} item(ns) com erro.` : ''}`,
      });

      // Limpar
      setPendingFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Erro geral na importação:', error);
      setShowProgressDialog(false);
      toast({
        title: "Erro na importação",
        description: `Erro ao importar itens do Excel: ${error instanceof Error ? error.message : 'Verifique o formato do arquivo.'}`,
        variant: "destructive",
      });
      setPendingFile(null);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  // Filtrar itens
  const filteredItems = costItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = !selectedCategory || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Obter categorias únicas
  const categories = Array.from(new Set(costItems.map(item => item.category)));

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Carregando...</div>
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">Erro ao carregar itens de custo</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Base de Custos</h1>
            <p className="text-muted-foreground">
              Gerencie os itens de custo utilizados como subitens nas propostas
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Exportar Excel
            </Button>
            <Button variant="outline" onClick={handleImportClick}>
              <Upload className="mr-2 h-4 w-4" />
              Importar Excel
            </Button>
            <Button onClick={handleNewItem}>
              <Plus className="mr-2 h-4 w-4" />
              Novo Item
            </Button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleImport}
            style={{ display: 'none' }}
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filtros</CardTitle>
            <CardDescription>
              Filtre os itens por nome, categoria ou tags
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nome ou tags..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border border-input rounded-md bg-background"
              >
                <option value="">Todas as categorias</option>
                {categories.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Itens de Custo</CardTitle>
            <CardDescription>
              {filteredItems.length} item(ns) encontrado(s)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Unidade</TableHead>
                  <TableHead>Custo Unitário</TableHead>
                  <TableHead>Tags</TableHead>
                  <TableHead>Última Atualização</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{item.category}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{item.unitOfMeasure}</Badge>
                    </TableCell>
                    <TableCell>
                      R$ {item.unitCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        {item.tags.map(tag => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      {new Date(item.lastUpdated).toLocaleDateString('pt-BR')}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditItem(item)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <CostItemFormDialog
          isOpen={isDialogOpen}
          onClose={() => {
            setIsDialogOpen(false);
            setEditingItem(null);
          }}
          onSubmit={editingItem ? handleUpdateItem : handleCreateItem}
          editingItem={editingItem}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />

        <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Deseja apagar os itens existentes?</AlertDialogTitle>
              <AlertDialogDescription>
                Você pode escolher apagar todos os itens de custo existentes antes de importar os novos itens do Excel, ou manter os itens existentes e apenas adicionar os novos.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => {
                setShowDeleteConfirm(false);
                setPendingFile(null);
              }}>
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction onClick={() => processImport(false)}>
                Manter Existentes
              </AlertDialogAction>
              <AlertDialogAction onClick={() => processImport(true)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Apagar e Importar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Dialog open={showProgressDialog} onOpenChange={setShowProgressDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Importando itens</DialogTitle>
              <DialogDescription>
                Aguarde enquanto os itens são importados...
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <Progress value={importProgress} className="w-full" />
              <p className="text-sm text-muted-foreground text-center">
                {importStatus}
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
};

export default CostItems;
