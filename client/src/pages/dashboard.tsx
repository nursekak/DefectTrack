import { StatsCard } from "@/components/stats-card";
import { DefectCard } from "@/components/defect-card";
import { CreateDefectDialog } from "@/components/create-defect-dialog";
import { AlertTriangle, CheckCircle2, Clock, XCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const statusData = [
  { name: "Новая", value: 45 },
  { name: "В работе", value: 67 },
  { name: "На проверке", value: 23 },
  { name: "Закрыта", value: 89 },
];

const priorityData = [
  { name: "Высокий", value: 34 },
  { name: "Средний", value: 112 },
  { name: "Низкий", value: 78 },
];

const COLORS = ["#9333ea", "#3b82f6", "#f59e0b", "#10b981"];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Панель управления</h1>
          <p className="text-muted-foreground mt-1">
            Обзор дефектов и статистика по проектам
          </p>
        </div>
        <CreateDefectDialog />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Всего дефектов"
          value={224}
          icon={AlertTriangle}
          trend={{ value: "+12% за месяц", isPositive: false }}
        />
        <StatsCard
          title="В работе"
          value={67}
          icon={Clock}
          trend={{ value: "-5% за неделю", isPositive: true }}
        />
        <StatsCard
          title="Закрыто"
          value={89}
          icon={CheckCircle2}
          trend={{ value: "+23% за месяц", isPositive: true }}
        />
        <StatsCard
          title="Просрочено"
          value={12}
          icon={XCircle}
          trend={{ value: "+3 за неделю", isPositive: false }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Дефекты по статусам</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="name" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px'
                  }}
                />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Распределение по приоритету</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Последние дефекты</h2>
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Поиск дефектов..."
              className="pl-9"
              data-testid="input-search"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <DefectCard
            id="DEF-142"
            title="Трещина в стене на 3 этаже"
            description="Обнаружена вертикальная трещина шириной 2мм в несущей стене секции А"
            status="in_progress"
            priority="high"
            assignee={{ name: "Иванов И.И." }}
            dueDate="15.02.2025"
            location="Этаж 3, Секция А"
            onClick={() => console.log("Defect DEF-142 clicked")}
          />
          <DefectCard
            id="DEF-141"
            title="Протечка в санузле квартиры 45"
            description="Обнаружена протечка воды под раковиной, требуется замена уплотнителя"
            status="review"
            priority="medium"
            assignee={{ name: "Петров П.П." }}
            dueDate="18.02.2025"
            location="Кв. 45, Санузел"
            onClick={() => console.log("Defect DEF-141 clicked")}
          />
          <DefectCard
            id="DEF-140"
            title="Неровности на полу в коридоре"
            description="Перепад высот более 5мм на участке 2м, требуется выравнивание"
            status="new"
            priority="low"
            dueDate="25.02.2025"
            location="Секция Б, Коридор"
            onClick={() => console.log("Defect DEF-140 clicked")}
          />
          <DefectCard
            id="DEF-139"
            title="Отсутствие освещения в подъезде"
            description="Не работают светильники на 2 и 3 этажах, требуется проверка электрики"
            status="closed"
            priority="medium"
            assignee={{ name: "Сидоров С.С." }}
            dueDate="10.02.2025"
            location="Подъезд 2"
            onClick={() => console.log("Defect DEF-139 clicked")}
          />
        </div>
      </div>
    </div>
  );
}
