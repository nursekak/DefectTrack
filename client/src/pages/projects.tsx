import { ProjectCard } from "@/components/project-card";
import { Button } from "@/components/ui/button";
import { Plus, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

const mockProjects = [
  {
    id: "PROJ-001",
    name: "ЖК Северный",
    description: "Жилой комплекс на 500 квартир, 3 корпуса",
    defectCount: 23,
    teamSize: 12,
    deadline: "30.06.2025",
  },
  {
    id: "PROJ-002",
    name: "БЦ Лотос",
    description: "Бизнес-центр класса А, 15 этажей",
    defectCount: 8,
    teamSize: 8,
    deadline: "15.04.2025",
  },
  {
    id: "PROJ-003",
    name: "ТЦ Галерея",
    description: "Торговый центр с подземной парковкой",
    defectCount: 34,
    teamSize: 15,
    deadline: "20.08.2025",
  },
  {
    id: "PROJ-004",
    name: "ЖК Южный",
    description: "Малоэтажный жилой комплекс, 6 корпусов",
    defectCount: 12,
    teamSize: 10,
    deadline: "10.05.2025",
  },
];

export default function Projects() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Проекты</h1>
          <p className="text-muted-foreground mt-1">
            Управление строительными объектами
          </p>
        </div>
        <Button size="default" data-testid="button-create-project">
          <Plus className="h-4 w-4 mr-2" />
          Создать проект
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Поиск проектов..."
          className="pl-9"
          data-testid="input-search"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockProjects.map((project) => (
          <ProjectCard
            key={project.id}
            {...project}
            onClick={() => console.log(`Project ${project.id} clicked`)}
          />
        ))}
      </div>
    </div>
  );
}
