import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileSpreadsheet } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const timelineData = [
  { month: "Янв", new: 12, closed: 8, inProgress: 15 },
  { month: "Фев", new: 19, closed: 14, inProgress: 18 },
  { month: "Мар", new: 15, closed: 20, inProgress: 22 },
  { month: "Апр", new: 22, closed: 18, inProgress: 25 },
  { month: "Май", new: 18, closed: 24, inProgress: 20 },
  { month: "Июн", new: 25, closed: 28, inProgress: 17 },
];

const performanceData = [
  { assignee: "Иванов И.И.", completed: 45, active: 8 },
  { assignee: "Петров П.П.", completed: 38, active: 12 },
  { assignee: "Сидоров С.С.", completed: 52, active: 6 },
  { assignee: "Козлов К.К.", completed: 29, active: 15 },
];

export default function Reports() {
  const handleExport = (format: string) => {
    console.log(`Exporting report as ${format}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Отчёты и аналитика</h1>
          <p className="text-muted-foreground mt-1">
            Статистика и визуализация данных по дефектам
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Select defaultValue="month">
            <SelectTrigger className="w-48" data-testid="select-period">
              <SelectValue placeholder="Период" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Неделя</SelectItem>
              <SelectItem value="month">Месяц</SelectItem>
              <SelectItem value="quarter">Квартал</SelectItem>
              <SelectItem value="year">Год</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => handleExport("csv")} data-testid="button-export-csv">
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            CSV
          </Button>
          <Button variant="outline" onClick={() => handleExport("excel")} data-testid="button-export-excel">
            <Download className="h-4 w-4 mr-2" />
            Excel
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Динамика дефектов по времени</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="month" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="new" 
                stroke="#9333ea" 
                name="Новые"
                strokeWidth={2}
              />
              <Line 
                type="monotone" 
                dataKey="inProgress" 
                stroke="#3b82f6" 
                name="В работе"
                strokeWidth={2}
              />
              <Line 
                type="monotone" 
                dataKey="closed" 
                stroke="#10b981" 
                name="Закрытые"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Производительность исполнителей</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="assignee" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px'
                }}
              />
              <Legend />
              <Bar dataKey="completed" fill="hsl(var(--chart-2))" name="Завершено" radius={[4, 4, 0, 0]} />
              <Bar dataKey="active" fill="hsl(var(--chart-1))" name="В работе" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Среднее время устранения</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary" data-testid="text-avg-resolution-time">
              5.2 дня
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              По всем проектам
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Процент выполнения в срок</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400" data-testid="text-on-time-percentage">
              87%
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              За последний месяц
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Критические дефекты</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600 dark:text-red-400" data-testid="text-critical-defects">
              12
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Требуют внимания
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
