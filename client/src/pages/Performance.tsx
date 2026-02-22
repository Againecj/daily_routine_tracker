import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { format, subDays, startOfWeek } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Flame, TrendingUp, Clock, Target } from "lucide-react";

export default function Performance() {
  const today = format(new Date(), "yyyy-MM-dd");
  const weekStart = format(startOfWeek(new Date()), "yyyy-MM-dd");

  const { data: todayPerformance } = trpc.performance.getDailyPerformance.useQuery({ date: today });
  const { data: weekPerformance } = trpc.performance.getWeeklyPerformance.useQuery({ startDate: weekStart });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Acompanhamento de Desempenho</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">Monitore seu progresso e produtividade</p>
      </div>

      {/* Today's Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 border-blue-200 dark:border-blue-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Produtividade Hoje
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {todayPerformance?.productivityPercentage || 0}%
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">de tarefas concluídas</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950 dark:to-orange-900 border-orange-200 dark:border-orange-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <Flame className="w-4 h-4" />
              Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">
              {todayPerformance?.streak || 0}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">dias consecutivos</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950 dark:to-purple-900 border-purple-200 dark:border-purple-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Tempo Total
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
              {Math.round((todayPerformance?.totalTimeSpent || 0) / 60)}h
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">dedicado hoje</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 border-green-200 dark:border-green-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-300 flex items-center gap-2">
              <Target className="w-4 h-4" />
              Tarefas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">
              {todayPerformance?.completedTasks || 0}/{todayPerformance?.totalTasks || 0}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">concluídas</p>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Desempenho Semanal</CardTitle>
          <CardDescription>
            Semana de {format(new Date(weekStart), "d 'de' MMMM", { locale: ptBR })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {weekPerformance && weekPerformance.length > 0 ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Total de Tarefas</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                    {weekPerformance.reduce((sum, p) => sum + p.totalTasks, 0)}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Concluídas</p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">
                    {weekPerformance.reduce((sum, p) => sum + p.completedTasks, 0)}
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Produtividade Média</p>
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">
                    {Math.round(
                      weekPerformance.reduce((sum, p) => sum + parseFloat(p.productivityPercentage.toString()), 0) /
                        weekPerformance.length
                    )}%
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-800">
                  <p className="text-sm text-slate-600 dark:text-slate-400">Tempo Total</p>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
                    {Math.round(weekPerformance.reduce((sum, p) => sum + p.totalTimeSpent, 0) / 60)}h
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-slate-200 dark:border-slate-700 pt-6">
                <h4 className="font-semibold text-slate-900 dark:text-white mb-4">Desempenho por Dia</h4>
                <div className="space-y-3">
                  {weekPerformance.map((perf, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">
                          {format(new Date(perf.date), "EEEE", { locale: ptBR })}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {perf.completedTasks}/{perf.totalTasks} tarefas
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-slate-900 dark:text-white">
                          {Math.round(parseFloat(perf.productivityPercentage.toString()))}%
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {Math.round(perf.totalTimeSpent / 60)}h
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-slate-600 dark:text-slate-400">Nenhum dado disponível para esta semana</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tips */}
      <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-950 dark:to-indigo-900 border-indigo-200 dark:border-indigo-800">
        <CardHeader>
          <CardTitle>Dicas de Produtividade</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-slate-700 dark:text-slate-300">
            <li>✓ Defina metas realistas para cada dia</li>
            <li>✓ Priorize tarefas de alta importância</li>
            <li>✓ Mantenha um streak consistente</li>
            <li>✓ Revise seu desempenho semanalmente</li>
            <li>✓ Ajuste suas categorias conforme necessário</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
