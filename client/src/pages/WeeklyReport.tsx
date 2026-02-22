import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { format, startOfWeek, subWeeks, addWeeks } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Download, Share2 } from "lucide-react";
import { useState } from "react";
import ShareDialog from "@/components/ShareDialog";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ["#3B82F6", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899", "#14B8A6"];

export default function WeeklyReport() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [shareOpen, setShareOpen] = useState(false);
  const weekStart = format(addWeeks(startOfWeek(new Date()), weekOffset), "yyyy-MM-dd");

  const { data: performance = [] } = trpc.performance.getWeeklyPerformance.useQuery({ startDate: weekStart });
  const { data: categories = [] } = trpc.categories.list.useQuery();

  // Prepare chart data
  const chartData = performance.map(p => ({
    day: format(new Date(p.date), "EEE", { locale: ptBR }),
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Relatório Semanal</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Semana de {format(new Date(weekStart), "d 'de' MMMM", { locale: ptBR })}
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

      {/* Week Navigation */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setWeekOffset(weekOffset - 1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>

            <div className="text-center">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                {format(new Date(weekStart), "d 'de' MMMM 'a' ", { locale: ptBR })}
                {format(addWeeks(new Date(weekStart), 1), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
              </h2>
            </div>

            <Button
              variant="outline"
              size="icon"
              onClick={() => setWeekOffset(weekOffset + 1)}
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
        {/* Productivity Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Produtividade por Dia</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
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

        {/* Tasks Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Tarefas por Dia</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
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

      {/* Detailed Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Análise Detalhada</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-white">Dia</th>
                  <th className="text-center py-3 px-4 font-semibold text-slate-900 dark:text-white">Tarefas</th>
                  <th className="text-center py-3 px-4 font-semibold text-slate-900 dark:text-white">Concluídas</th>
                  <th className="text-center py-3 px-4 font-semibold text-slate-900 dark:text-white">Produtividade</th>
                  <th className="text-center py-3 px-4 font-semibold text-slate-900 dark:text-white">Horas</th>
                </tr>
              </thead>
              <tbody>
                {chartData.map((row, idx) => (
                  <tr key={idx} className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800">
                    <td className="py-3 px-4 text-slate-900 dark:text-white font-medium">{row.day}</td>
                    <td className="py-3 px-4 text-center text-slate-600 dark:text-slate-400">{row.total}</td>
                    <td className="py-3 px-4 text-center text-green-600 dark:text-green-400 font-semibold">{row.completed}</td>
                    <td className="py-3 px-4 text-center text-purple-600 dark:text-purple-400 font-semibold">{row.productivity}%</td>
                    <td className="py-3 px-4 text-center text-slate-600 dark:text-slate-400">{row.time}h</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Insights */}
      <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-950 dark:to-indigo-900 border-indigo-200 dark:border-indigo-800">
        <CardHeader>
          <CardTitle>Insights da Semana</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-slate-700 dark:text-slate-300">
          <p>✓ Você completou {completedTasks} de {totalTasks} tarefas ({Math.round((completedTasks / totalTasks) * 100)}%)</p>
          <p>✓ Produtividade média: {avgProductivity}%</p>
          <p>✓ Tempo total dedicado: {totalTime} horas</p>
          <p>✓ Melhor dia: {chartData.length > 0 ? chartData.reduce((a, b) => a.productivity > b.productivity ? a : b).day : "N/A"}</p>
        </CardContent>
      </Card>

      {/* Share Dialog */}
      <ShareDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        weekStart={weekStart}
        stats={{
          totalTasks,
          completedTasks,
          productivityPercentage: avgProductivity,
          totalTimeSpent: totalTime * 60,
          streak: 0, // This would come from performance data
        }}
      />
    </div>
  );
}
