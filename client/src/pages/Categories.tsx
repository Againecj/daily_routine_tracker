import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { Plus, Trash2, Edit2 } from "lucide-react";
import { toast } from "sonner";

const COLORS = [
  "#3B82F6", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6",
  "#EC4899", "#14B8A6", "#F97316", "#06B6D4", "#6366F1"
];

const ICONS = [
  "bookmark", "briefcase", "book", "heart", "gamepad2",
  "music", "coffee", "dumbbell", "brain", "target"
];

export default function Categories() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLORS[0]);
  const [icon, setIcon] = useState(ICONS[0]);

  const { data: categories = [], refetch } = trpc.categories.list.useQuery();
  const createCategoryMutation = trpc.categories.create.useMutation();
  const updateCategoryMutation = trpc.categories.update.useMutation();
  const deleteCategoryMutation = trpc.categories.delete.useMutation();
  const utils = trpc.useUtils();

  const handleOpenDialog = (category?: any) => {
    if (category) {
      setEditingId(category.id);
      setName(category.name);
      setColor(category.color);
      setIcon(category.icon);
    } else {
      setEditingId(null);
      setName("");
      setColor(COLORS[0]);
      setIcon(ICONS[0]);
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error("O nome da categoria é obrigatório");
      return;
    }

    try {
      if (editingId) {
        await updateCategoryMutation.mutateAsync({
          id: editingId,
          name,
          color,
          icon,
        });
        toast.success("Categoria atualizada com sucesso!");
      } else {
        await createCategoryMutation.mutateAsync({
          name,
          color,
          icon,
        });
        toast.success("Categoria criada com sucesso!");
      }

      utils.categories.list.invalidate();
      setIsDialogOpen(false);
    } catch (error) {
      toast.error("Erro ao salvar categoria");
    }
  };

  const handleDelete = async (categoryId: number) => {
    if (!confirm("Tem certeza que deseja eliminar esta categoria?")) return;

    try {
      await deleteCategoryMutation.mutateAsync({ id: categoryId });
      toast.success("Categoria eliminada com sucesso!");
      utils.categories.list.invalidate();
    } catch (error) {
      toast.error("Erro ao eliminar categoria");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Categorias</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Organize suas tarefas em categorias</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="gap-2">
          <Plus className="w-4 h-4" />
          Nova Categoria
        </Button>
      </div>

      {/* Categories Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map(category => (
          <Card key={category.id} className="hover:shadow-lg transition">
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl"
                  style={{ backgroundColor: category.color }}
                >
                  {category.icon === "bookmark" && "📌"}
                  {category.icon === "briefcase" && "💼"}
                  {category.icon === "book" && "📚"}
                  {category.icon === "heart" && "❤️"}
                  {category.icon === "gamepad2" && "🎮"}
                  {category.icon === "music" && "🎵"}
                  {category.icon === "coffee" && "☕"}
                  {category.icon === "dumbbell" && "💪"}
                  {category.icon === "brain" && "🧠"}
                  {category.icon === "target" && "🎯"}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleOpenDialog(category)}
                    className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition"
                  >
                    <Edit2 className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                  </button>
                  <button
                    onClick={() => handleDelete(category.id)}
                    className="p-2 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg transition"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-white">{category.name}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                Cor: <span style={{ color: category.color }}>●</span> {category.color}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {categories.length === 0 && (
        <Card>
          <CardContent className="pt-12 pb-12 text-center">
            <p className="text-slate-600 dark:text-slate-400 mb-4">Nenhuma categoria criada ainda</p>
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="w-4 h-4" />
              Criar Primeira Categoria
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingId ? "Editar Categoria" : "Nova Categoria"}</DialogTitle>
            <DialogDescription>
              {editingId ? "Atualize os detalhes da categoria" : "Crie uma nova categoria para organizar suas tarefas"}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Nome da Categoria *</Label>
              <Input
                id="name"
                placeholder="Ex: Estudo, Trabalho, Saúde"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            {/* Color */}
            <div className="space-y-2">
              <Label>Cor</Label>
              <div className="grid grid-cols-5 gap-2">
                {COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-10 h-10 rounded-lg border-2 transition ${
                      color === c ? "border-slate-900 dark:border-white" : "border-transparent"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            {/* Icon */}
            <div className="space-y-2">
              <Label>Ícone</Label>
              <div className="grid grid-cols-5 gap-2">
                {ICONS.map(ic => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setIcon(ic)}
                    className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center text-lg transition ${
                      icon === ic
                        ? "border-slate-900 dark:border-white bg-slate-100 dark:bg-slate-700"
                        : "border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {ic === "bookmark" && "📌"}
                    {ic === "briefcase" && "💼"}
                    {ic === "book" && "📚"}
                    {ic === "heart" && "❤️"}
                    {ic === "gamepad2" && "🎮"}
                    {ic === "music" && "🎵"}
                    {ic === "coffee" && "☕"}
                    {ic === "dumbbell" && "💪"}
                    {ic === "brain" && "🧠"}
                    {ic === "target" && "🎯"}
                  </button>
                ))}
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 justify-end pt-4">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={createCategoryMutation.isPending || updateCategoryMutation.isPending}>
                {editingId ? "Atualizar" : "Criar"} Categoria
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
