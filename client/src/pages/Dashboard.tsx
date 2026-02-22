import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CheckCircle2, Clock, Flame, Plus, TrendingUp } from "lucide-react";
import { useState } from "react";
import TaskDialog from "@/components/TaskDialog";

export default function Dashboard() {
  const { user } = useAuth();
  const today = format(new Date(), "yyyy-MM-dd");
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);

  // Fetch data
  const { data: tasks = [] } = trpc.tasks.list.useQuery({ date: today });
  const { data: categories = [] } = trpc.categories.list.useQuery();
  const { data: performance } = trpc.performance.getDailyPerformance.useQuery({ date: today });

  // Calculate stats
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const productivityPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const pendingTasks = tasks.filter(t => !t.completed);

  // Group tasks by category
  const tasksByCategory = categories.map(cat => ({
    ...cat,
    tasks: tasks.filter(t => t.categoryId === cat.id),
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
            Bem-vindo, {user?.name}!
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            {format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
        </div>
        <Button onClick={() => setIsTaskDialogOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Nova Tarefa
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-4 gap-4">
        {/* Total Tasks */}
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 dark:border-blue-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Total de Tarefas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{totalTasks}</div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">para hoje</p>
          </CardContent>
        </Card>

        {/* Completed Tasks */}
        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-green-200 dark:border-green-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              Concluídas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">{completedTasks}</div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">de {totalTasks}</p>
          </CardContent>
        </Card>

        {/* Productivity */}
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-purple-200 dark:border-purple-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Produtividade
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">{productivityPercentage}%</div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">de progresso</p>
          </CardContent>
        </Card>

        {/* Streak */}
        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-orange-200 dark:border-orange-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <Flame className="w-4 h-4" />
              Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">
              {performance?.streak || 0}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">dias consecutivos</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Pending Tasks */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Tarefas Pendentes</CardTitle>
              <CardDescription>{pendingTasks.length} tarefas aguardando conclusão</CardDescription>
            </CardHeader>
            <CardContent>
              {pendingTasks.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-2" />
                  <p className="text-slate-600 dark:text-slate-400">Parabéns! Todas as tarefas foram concluídas!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingTasks.map(task => {
                    const category = categories.find(c => c.id === task.categoryId);
                    return (
                      <div
                        key={task.id}
                        className="flex items-start gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                      >
                        <div
                          className="w-3 h-3 rounded-full mt-2 flex-shrink-0"
                          style={{ backgroundColor: category?.color || "#3B82F6" }}
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-slate-900 dark:text-white">{task.title}</h4>
                          {task.description && (
                            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{task.description}</p>
                          )}
                          <div className="flex items-center gap-4 mt-2 text-xs text-slate-500 dark:text-slate-400">
                            {task.scheduledTime && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {task.scheduledTime}
                              </span>
                            )}
                            {task.estimatedDuration && (
                              <span>{task.estimatedDuration} min</span>
                            )}
                            <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 rounded text-xs">
                              {task.priority === "high" ? "Alta" : task.priority === "medium" ? "Média" : "Baixa"}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Categories Overview */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Categorias</CardTitle>
              <CardDescription>{categories.length} categorias criadas</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {tasksByCategory.map(cat => (
                  <div key={cat.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="text-sm font-medium text-slate-900 dark:text-white">{cat.name}</span>
                    </div>
                    <span className="text-sm text-slate-600 dark:text-slate-400">{cat.tasks.length}</span>
                  </div>
                ))}
                {categories.length === 0 && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 text-center py-4">
                    Nenhuma categoria criada
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Task Dialog */}
      <TaskDialog open={isTaskDialogOpen} onOpenChange={setIsTaskDialogOpen} />
    </div>
  );
}
