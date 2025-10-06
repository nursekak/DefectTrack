import { Badge } from "@/components/ui/badge";
import { AlertCircle, Circle, Minus } from "lucide-react";

export type Priority = "high" | "medium" | "low";

interface PriorityBadgeProps {
  priority: Priority;
}

const priorityConfig: Record<Priority, { label: string; icon: React.ElementType; className: string }> = {
  high: { 
    label: "Высокий", 
    icon: AlertCircle,
    className: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300" 
  },
  medium: { 
    label: "Средний", 
    icon: Circle,
    className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300" 
  },
  low: { 
    label: "Низкий", 
    icon: Minus,
    className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" 
  },
};

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const config = priorityConfig[priority];
  const Icon = config.icon;
  
  return (
    <Badge variant="secondary" className={config.className} data-testid={`badge-priority-${priority}`}>
      <Icon className="h-3 w-3 mr-1" />
      {config.label}
    </Badge>
  );
}
