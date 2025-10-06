import { Badge } from "@/components/ui/badge";

export type DefectStatus = "new" | "in_progress" | "review" | "closed" | "cancelled";

interface DefectStatusBadgeProps {
  status: DefectStatus;
}

const statusConfig: Record<DefectStatus, { label: string; className: string }> = {
  new: { 
    label: "Новая", 
    className: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300" 
  },
  in_progress: { 
    label: "В работе", 
    className: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" 
  },
  review: { 
    label: "На проверке", 
    className: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300" 
  },
  closed: { 
    label: "Закрыта", 
    className: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" 
  },
  cancelled: { 
    label: "Отменена", 
    className: "bg-gray-100 text-gray-800 dark:bg-gray-800/50 dark:text-gray-300" 
  },
};

export function DefectStatusBadge({ status }: DefectStatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <Badge variant="secondary" className={config.className} data-testid={`badge-status-${status}`}>
      {config.label}
    </Badge>
  );
}
