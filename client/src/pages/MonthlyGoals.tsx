import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Plus, Target } from "lucide-react";
import { toast } from "sonner";

export default function MonthlyGoals() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [month, setMonth] = useState(format(new Date(), "yyyy-MM"));
  const [targetProductivity, setTargetProductivity] = useState("80");
  const [targetTasks, setTargetTasks] = useState("30");

  const { data: goal } = trpc.monthlyGoals.getGoal.useQuery({ month });
  const createGoalMutation = trpc.monthlyGoals.createGoal.useMutation();
  const updateGoalMutation = trpc.monthlyGoals.updateGoal.useMutation();
  const utils = trpc.useUtils();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (goal) {
        await updateGoalMutation.mutateAsync({
          id: goal.id,
          targetProductivityPercentage: parseInt(targetProductivity),
          targetTotalTasks: parseInt(targetTasks),
        });
        toast.success("Meta atualizada com sucesso!");
      } else {
        await createGoalMutation.mutateAsync({
          month,
          targetProductivityPercentage: parseInt(targetProductivity),
          targetTotalTasks: parseInt(targetTasks),
        });
        toast.success("Meta criada com sucesso!");
      }

      utils.monthlyGoals.getGoal.invalidate();
      setIsDialogOpen(false);
    } catch (error) {
      toast.error("Erro ao salvar meta");
    }
  };

  const progressProductivity = goal
    ? Math.round((parseFloat(goal.currentProductivityPercentage.toString()) / parseFloat(goal.targetProductivityPercentage.toString())) * 100)
    : 0;
  const progressTasks = goal
    ? Math.round((goal.currentCompletedTasks / goal.targetTotalTasks) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Metas Mensais</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Defina e acompanhe suas metas de produtividade</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Nova Meta
        </Button>
      </div>

      {/* Current Month Goal */}
      {goal ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Meta para {format(new Date(month), "MMMM 'de' yyyy", { locale: ptBR })}</CardTitle>
              <CardDescription>Acompanhe seu progresso em relação às metas definidas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Productivity Goal */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Label className="text-base font-semibold text-slate-900 dark:text-white">
                    Meta de Produtividade
                  </Label>
                  <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {Math.round(parseFloat(goal.currentProductivityPercentage.toString()))}% / {goal.targetProductivityPercentage}%
                  </span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-4">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-purple-600 h-4 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(progressProductivity, 100)}%` }}
                  />
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                  {progressProductivity}% da meta atingida
                </p>
              </div>

              {/* Tasks Goal */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Label className="text-base font-semibold text-slate-900 dark:text-white">
                    Meta de Tarefas
                  </Label>
                  <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {goal.currentCompletedTasks} / {goal.targetTotalTasks}
                  </span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-4">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-4 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(progressTasks, 100)}%` }}
                  />
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                  {progressTasks}% da meta atingida
                </p>
              </div>

              <Button onClick={() => setIsDialogOpen(true)} variant="outline" className="w-full">
                Editar Meta
              </Button>
            </CardContent>
          </Card>

          {/* Insights */}
          <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-950 dark:to-indigo-900 border-indigo-200 dark:border-indigo-800">
            <CardHeader>
              <CardTitle>Status da Meta</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-slate-700 dark:text-slate-300">
              {progressProductivity >= 100 ? (
                <p>✓ Parabéns! Você atingiu a meta de produtividade!</p>
              ) : (
                <p>• Você precisa de mais {parseFloat(goal.targetProductivityPercentage.toString()) - Math.round(parseFloat(goal.currentProductivityPercentage.toString()))}% de produtividade</p>
              )}
              {progressTasks >= 100 ? (
                <p>✓ Parabéns! Você completou a meta de tarefas!</p>
              ) : (
                <p>• Você precisa completar mais {goal.targetTotalTasks - goal.currentCompletedTasks} tarefas</p>
              )}
              {progressProductivity >= 100 && progressTasks >= 100 && (
                <p className="text-lg font-semibold">🎉 Todas as metas foram atingidas!</p>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card>
          <CardContent className="pt-12 pb-12 text-center">
            <Target className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              Nenhuma meta definida para {format(new Date(month), "MMMM 'de' yyyy", { locale: ptBR })}
            </p>
            <Button onClick={() => setIsDialogOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Criar Primeira Meta
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{goal ? "Editar Meta" : "Nova Meta Mensal"}</DialogTitle>
            <DialogDescription>
              Defina suas metas de produtividade para {format(new Date(month), "MMMM 'de' yyyy", { locale: ptBR })}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Month */}
            <div className="space-y-2">
              <Label htmlFor="month">Mês</Label>
              <Input
                id="month"
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                disabled={!!goal}
              />
            </div>

            {/* Target Productivity */}
            <div className="space-y-2">
              <Label htmlFor="productivity">Meta de Produtividade (%)</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="productivity"
                  type="number"
                  min="0"
                  max="100"
                  value={targetProductivity}
                  onChange={(e) => setTargetProductivity(e.target.value)}
                  required
                />
                <span className="text-slate-600 dark:text-slate-400">%</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Defina o percentual de tarefas que deseja completar
              </p>
            </div>

            {/* Target Tasks */}
            <div className="space-y-2">
              <Label htmlFor="tasks">Meta de Tarefas</Label>
              <Input
                id="tasks"
                type="number"
                min="1"
                value={targetTasks}
                onChange={(e) => setTargetTasks(e.target.value)}
                required
              />
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Número total de tarefas que deseja completar
              </p>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 justify-end pt-4">
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={createGoalMutation.isPending || updateGoalMutation.isPending}>
                {goal ? "Atualizar" : "Criar"} Meta
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
