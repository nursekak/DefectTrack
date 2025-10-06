import { StatsCard } from "../stats-card";
import { AlertTriangle } from "lucide-react";

export default function StatsCardExample() {
  return (
    <div className="p-4 max-w-sm">
      <StatsCard
        title="Всего дефектов"
        value={142}
        icon={AlertTriangle}
        trend={{ value: "+12% за месяц", isPositive: false }}
      />
    </div>
  );
}
