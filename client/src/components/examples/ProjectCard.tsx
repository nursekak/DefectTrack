import { ProjectCard } from "../project-card";

export default function ProjectCardExample() {
  return (
    <div className="p-4 max-w-md">
      <ProjectCard
        id="PROJ-001"
        name="ЖК Северный"
        description="Жилой комплекс на 500 квартир"
        defectCount={23}
        teamSize={12}
        deadline="30.06.2025"
        onClick={() => console.log("Project clicked")}
      />
    </div>
  );
}
