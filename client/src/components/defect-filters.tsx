import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface DefectFiltersProps {
  onReset?: () => void;
}

export function DefectFilters({ onReset }: DefectFiltersProps) {
  return (
    <Card>
      <CardContent className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Фильтры</h3>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onReset}
            data-testid="button-reset-filters"
          >
            <X className="h-4 w-4 mr-1" />
            Сбросить
          </Button>
        </div>

        <div className="space-y-4">
          <div>
            <Label className="text-sm font-medium mb-3 block">Статус</Label>
            <div className="space-y-2">
              {[
                { id: "new", label: "Новая" },
                { id: "in_progress", label: "В работе" },
                { id: "review", label: "На проверке" },
                { id: "closed", label: "Закрыта" },
                { id: "cancelled", label: "Отменена" },
              ].map((status) => (
                <div key={status.id} className="flex items-center space-x-2">
                  <Checkbox id={`status-${status.id}`} data-testid={`checkbox-status-${status.id}`} />
                  <label
                    htmlFor={`status-${status.id}`}
                    className="text-sm cursor-pointer"
                  >
                    {status.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium mb-3 block">Приоритет</Label>
            <div className="space-y-2">
              {[
                { id: "high", label: "Высокий" },
                { id: "medium", label: "Средний" },
                { id: "low", label: "Низкий" },
              ].map((priority) => (
                <div key={priority.id} className="flex items-center space-x-2">
                  <Checkbox id={`priority-${priority.id}`} data-testid={`checkbox-priority-${priority.id}`} />
                  <label
                    htmlFor={`priority-${priority.id}`}
                    className="text-sm cursor-pointer"
                  >
                    {priority.label}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
