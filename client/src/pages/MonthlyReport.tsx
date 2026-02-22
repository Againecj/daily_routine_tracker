import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { format, startOfMonth, subMonths, addMonths, eachDayOfInterval, endOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Download, Share2 } from "lucide-react";
import { useState } from "react";
import ShareDialog from "@/components/ShareDialog";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function MonthlyReport() {
  const [monthOffset, setMonthOffset] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);
  const monthStart = format(addMonths(startOfMonth(new Date()), monthOffset), "yyyy-MM");

  const { data: performance = [] } = trpc.performance.getMonthlyPerformance.useQuery({ month: monthStart });

  // Prepare chart data
  const chartData = performance.map(p => ({
    date: format(new Date(p.date), "d", { locale: ptBR }),
    productivity: Math.round(parseFloat(p.productivityPercentage.toString())),
    completed: p.completedTasks,
    total: p.totalTasks,
    time: Math.round(p.totalTimeSpent / 60),
  }));

  // Calculate totals
  const totalTasks = performance.reduce((sum, p) => sum + p.totalTasks, 0);
  const completedTasks = performance.reduce((sum, p) => sum + p.completedTasks, 0);
  const avgProductivity = performance.length > 0
    ? Math.round(
        performance.reduce((sum, p) => sum + parseFloat(p.productivityPercentage.toString()), 0) /
          performance.length
      )
    : 0;
  const totalTime = Math.round(performance.reduce((sum, p) => sum + p.totalTimeSpent, 0) / 60);

  // Weekly breakdown
  const weeks = [];
  const monthDate = new Date(monthStart);
  const start = startOfMonth(monthDate);
  const end = endOfMonth(monthDate);
  
  for (let i = 0; i < Math.ceil((end.getDate()) / 7); i++) {
    const weekStart = i * 7 + 1;
    const weekEnd = Math.min((i + 1) * 7, end.getDate());
    const weekPerformance = performance.filter(p => {
      const day = parseInt(format(new Date(p.date), "d"));
      return day >= weekStart && day <= weekEnd;
    });
    
    if (weekPerformance.length > 0) {
      weeks.push({
        week: `Semana ${i + 1} (${weekStart}-${weekEnd})`,
        tasks: weekPerformance.reduce((sum, p) => sum + p.totalTasks, 0),
        completed: weekPerformance.reduce((sum, p) => sum + p.completedTasks, 0),
        productivity: Math.round(
          weekPerformance.reduce((sum, p) => sum + parseFloat(p.productivityPercentage.toString()), 0) /
            weekPerformance.length
        ),
      });
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Relatório Mensal</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            {format(new Date(monthStart), "MMMM 'de' yyyy", { locale: ptBR })}
          </p>
        </div>
        <div className="flex gap-2">
          <Button className="gap-2">
            <Download className="w-4 h-4" />
            Exportar PDF
          </Button>
          <Button onClick={() => setShareOpen(true)} variant="outline" className="gap-2">
            <Share2 className="w-4 h-4" />
            Partilhar
          </Button>
        </div>
      </div>

      {/* Month Navigation */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setMonthOffset(monthOffset - 1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>

            <div className="text-center">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {format(new Date(monthStart), "MMMM 'de' yyyy", { locale: ptBR })}
              </h2>
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setMonthOffset(monthOffset + 1)}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Total de Tarefas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{totalTasks}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Tarefas Concluídas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">{completedTasks}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Produtividade Média</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">{avgProductivity}%</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Horas Dedicadas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">{totalTime}h</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Productivity Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Evolução da Produtividade</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="productivity"
                  stroke="#8B5CF6"
                  name="Produtividade (%)"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Daily Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>Tarefas por Dia</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="completed" fill="#10B981" name="Concluídas" />
                <Bar dataKey="total" fill="#3B82F6" name="Total" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Comparação entre Semanas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {weeks.map((week, idx) => (
              <div key={idx} className="p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                <h4 className="font-semibold text-slate-900 dark:text-white mb-3">{week.week}</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Tarefas:</span>
                    <span className="font-medium text-slate-900 dark:text-white">{week.completed}/{week.tasks}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Produtividade:</span>
                    <span className="font-medium text-purple-600 dark:text-purple-400">{week.productivity}%</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2 mt-2">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full"
                      style={{ width: `${week.productivity}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Insights */}
      <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-950 dark:to-indigo-900 border-indigo-200 dark:border-indigo-800">
        <CardHeader>
          <CardTitle>Insights do Mês</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-slate-700 dark:text-slate-300">
          <p>✓ Total de tarefas criadas: {totalTasks}</p>
          <p>✓ Taxa de conclusão: {totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%</p>
          <p>✓ Produtividade média: {avgProductivity}%</p>
          <p>✓ Tempo total dedicado: {totalTime} horas</p>
          <p>✓ Dias com atividade: {performance.length}</p>
          {weeks.length > 0 && (
            <p>✓ Semana mais produtiva: {weeks.reduce((a, b) => a.productivity > b.productivity ? a : b).week}</p>
          )}
        </CardContent>
      </Card>

      {/* Share Dialog */}
      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        weekStart={monthStart}
        stats={{
          totalTasks,
          completedTasks,
          productivityPercentage: avgProductivity,
          totalTimeSpent: totalTime * 60,
          streak: 0,
        }}
      />
    </div>
  );
}
