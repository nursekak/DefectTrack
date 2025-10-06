import { DefectCard } from "../defect-card";

export default function DefectCardExample() {
  return (
    <div className="p-4 max-w-md">
      <DefectCard
        id="DEF-142"
        title="Трещина в стене на 3 этаже"
        description="Обнаружена вертикальная трещина шириной 2мм в несущей стене секции А, требуется срочное обследование"
        status="in_progress"
        priority="high"
        assignee={{ name: "Иванов И.И." }}
        dueDate="15.02.2025"
        location="Этаж 3, Секция А"
        onClick={() => console.log("Defect clicked")}
      />
    </div>
  );
}
