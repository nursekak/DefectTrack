import { useState } from "react";
import { DefectCard } from "@/components/defect-card";
import { DefectFilters } from "@/components/defect-filters";
import { CreateDefectDialog } from "@/components/create-defect-dialog";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const mockDefects = [
  {
    id: "DEF-142",
    title: "Трещина в стене на 3 этаже",
    description: "Обнаружена вертикальная трещина шириной 2мм в несущей стене секции А, требуется срочное обследование",
    status: "in_progress" as const,
    priority: "high" as const,
    assignee: { name: "Иванов И.И." },
    dueDate: "15.02.2025",
    location: "Этаж 3, Секция А",
  },
  {
    id: "DEF-141",
    title: "Протечка в санузле квартиры 45",
    description: "Обнаружена протечка воды под раковиной, требуется замена уплотнителя и проверка труб",
    status: "review" as const,
    priority: "medium" as const,
    assignee: { name: "Петров П.П." },
    dueDate: "18.02.2025",
    location: "Кв. 45, Санузел",
  },
  {
    id: "DEF-140",
    title: "Неровности на полу в коридоре",
    description: "Перепад высот более 5мм на участке 2м, требуется выравнивание поверхности",
    status: "new" as const,
    priority: "low" as const,
    dueDate: "25.02.2025",
    location: "Секция Б, Коридор",
  },
  {
    id: "DEF-139",
    title: "Отсутствие освещения в подъезде",
    description: "Не работают светильники на 2 и 3 этажах, требуется проверка электрики и замена ламп",
    status: "closed" as const,
    priority: "medium" as const,
    assignee: { name: "Сидоров С.С." },
    dueDate: "10.02.2025",
    location: "Подъезд 2",
  },
  {
    id: "DEF-138",
    title: "Повреждение фасада здания",
    description: "Отслоение штукатурки на фасаде, площадь повреждения около 3 кв.м",
    status: "in_progress" as const,
    priority: "high" as const,
    assignee: { name: "Козлов К.К." },
    dueDate: "20.02.2025",
    location: "Фасад, Секция В",
  },
  {
    id: "DEF-137",
    title: "Шум от вентиляционной системы",
    description: "Повышенный уровень шума от вентиляции в квартирах 12-15",
    status: "new" as const,
    priority: "medium" as const,
    dueDate: "28.02.2025",
    location: "Секция А, Вентиляция",
  },
];

export default function Defects() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Дефекты</h1>
          <p className="text-muted-foreground mt-1">
            Управление и отслеживание всех дефектов
          </p>
        </div>
        <CreateDefectDialog />
      </div>

      <div className="flex gap-6">
        <aside className="w-64 flex-shrink-0">
          <DefectFilters onReset={() => console.log("Filters reset")} />
        </aside>

        <div className="flex-1 space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Поиск по названию, ID или описанию..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search"
              />
            </div>
            <Select defaultValue="newest">
              <SelectTrigger className="w-48" data-testid="select-sort">
                <SelectValue placeholder="Сортировка" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Сначала новые</SelectItem>
                <SelectItem value="oldest">Сначала старые</SelectItem>
                <SelectItem value="priority">По приоритету</SelectItem>
                <SelectItem value="deadline">По сроку</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {mockDefects.map((defect) => (
              <DefectCard
                key={defect.id}
                {...defect}
                onClick={() => console.log(`Defect ${defect.id} clicked`)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
