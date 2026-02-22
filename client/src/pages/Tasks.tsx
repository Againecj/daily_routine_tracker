import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { format, addDays, subDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Plus, ChevronLeft, ChevronRight, Trash2, CheckCircle2, Circle } from "lucide-react";
import TaskDialog from "@/components/TaskDialog";
import { toast } from "sonner";

export default function Tasks() {
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [filterPriority, setFilterPriority] = useState<string>("");
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);

  // Fetch data
  const { data: tasks = [], refetch: refetchTasks } = trpc.tasks.list.useQuery({ date: selectedDate });
  const { data: categories = [] } = trpc.categories.list.useQuery();
  const deleteTaskMutation = trpc.tasks.delete.useMutation();
  const completeTaskMutation = trpc.tasks.complete.useMutation();
  const utils = trpc.useUtils();

  // Filter tasks
  let filteredTasks = tasks;
  if (filterCategory) {
    filteredTasks = filteredTasks.filter(t => t.categoryId === parseInt(filterCategory));
  }
  if (filterPriority) {
    filteredTasks = filteredTasks.filter(t => t.priority === filterPriority);
  }

  const handleDeleteTask = async (taskId: number) => {
    if (!confirm("Tem certeza que deseja eliminar esta tarefa?")) return;

    try {
      await deleteTaskMutation.mutateAsync({ id: taskId });
      toast.success("Tarefa eliminada com sucesso!");
      utils.tasks.list.invalidate();
    } catch (error) {
      toast.error("Erro ao eliminar tarefa");
    }
  };

  const handleCompleteTask = async (taskId: number) => {
    try {
      await completeTaskMutation.mutateAsync({ id: taskId });
      toast.success("Tarefa marcada como concluída!");
      utils.tasks.list.invalidate();
    } catch (error) {
      toast.error("Erro ao marcar tarefa como concluída");
    }
  };

  const getCategoryName = (categoryId: number) => {
    return categories.find(c => c.id === categoryId)?.name || "Sem categoria";
  };

  const getCategoryColor = (categoryId: number) => {
    return categories.find(c => c.id === categoryId)?.color || "#3B82F6";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Tarefas</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Gerencie suas tarefas diárias</p>
        </div>
        <Button onClick={() => setIsTaskDialogOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Nova Tarefa
        </Button>
      </div>

      {/* Date Navigation */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSelectedDate(format(subDays(new Date(selectedDate), 1), "yyyy-MM-dd"))}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>

            <div className="text-center">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {format(new Date(selectedDate), "EEEE, d 'de' MMMM", { locale: ptBR })}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">{selectedDate}</p>
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setSelectedDate(format(addDays(new Date(selectedDate), 1), "yyyy-MM-dd"))}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
            Filtrar por Categoria
          </label>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger>
              <SelectValue placeholder="Todas as categorias" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todas as categorias</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat.id} value={cat.id.toString()}>
                  <div className="flex items-center gap-2">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    {cat.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2 block">
            Filtrar por Prioridade
          </label>
          <Select value={filterPriority} onValueChange={setFilterPriority}>
            <SelectTrigger>
              <SelectValue placeholder="Todas as prioridades" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">Todas as prioridades</SelectItem>
              <SelectItem value="low">Baixa</SelectItem>
              <SelectItem value="medium">Média</SelectItem>
              <SelectItem value="high">Alta</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Tasks List */}
      <Card>
        <CardHeader>
          <CardTitle>Tarefas do Dia</CardTitle>
          <CardDescription>{filteredTasks.length} tarefa(s) encontrada(s)</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredTasks.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle2 className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-slate-600 dark:text-slate-400">Nenhuma tarefa para este dia</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map(task => (
                <div
                  key={task.id}
                  className="flex items-start gap-4 p-4 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  <button
                    onClick={() => handleCompleteTask(task.id)}
                    className="mt-1 flex-shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    ) : (
                      <Circle className="w-6 h-6" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <h4 className={`font-medium ${task.completed ? "line-through text-slate-500" : "text-slate-900 dark:text-white"}`}>
                      {task.title}
                    </h4>
                    {task.description && (
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{task.description}</p>
                    )}
                    <div className="flex items-center gap-3 mt-2 flex-wrap">
                      <span
                        className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full text-white"
                        style={{ backgroundColor: getCategoryColor(task.categoryId) }}
                      >
                        {getCategoryName(task.categoryId)}
                      </span>
                      <span className="text-xs px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded-full text-slate-600 dark:text-slate-300">
                        {task.priority === "high" ? "🔴 Alta" : task.priority === "medium" ? "🟡 Média" : "🟢 Baixa"}
                      </span>
                      {task.scheduledTime && (
                        <span className="text-xs text-slate-600 dark:text-slate-400">
                          ⏰ {task.scheduledTime}
                        </span>
                      )}
                      {task.estimatedDuration && (
                        <span className="text-xs text-slate-600 dark:text-slate-400">
                          ⏱️ {task.estimatedDuration} min
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    className="flex-shrink-0 text-slate-400 hover:text-red-500 transition"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Task Dialog */}
      <TaskDialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen} date={selectedDate} />
    </div>
  );
}
