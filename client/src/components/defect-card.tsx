import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { DefectStatusBadge, type DefectStatus } from "@/components/defect-status-badge";
import { PriorityBadge, type Priority } from "@/components/priority-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Calendar, User, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DefectCardProps {
  id: string;
  title: string;
  description: string;
  status: DefectStatus;
  priority: Priority;
  assignee?: {
    name: string;
    avatar?: string;
  };
  dueDate?: string;
  location?: string;
  onClick?: () => void;
}

export function DefectCard({
  id,
  title,
  description,
  status,
  priority,
  assignee,
  dueDate,
  location,
  onClick,
}: DefectCardProps) {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  return (
    <Card className="hover-elevate cursor-pointer" onClick={onClick} data-testid={`card-defect-${id}`}>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0 pb-4">
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-mono text-muted-foreground" data-testid={`text-defect-id-${id}`}>#{id}</span>
            <DefectStatusBadge status={status} />
            <PriorityBadge priority={priority} />
          </div>
          <h3 className="font-semibold text-lg leading-tight" data-testid={`text-defect-title-${id}`}>{title}</h3>
        </div>
      </CardHeader>
      <CardContent className="pb-4">
        <p className="text-sm text-muted-foreground line-clamp-2" data-testid={`text-defect-description-${id}`}>
          {description}
        </p>
      </CardContent>
      <CardFooter className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
        {assignee && (
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              {assignee.avatar && <AvatarImage src={assignee.avatar} />}
              <AvatarFallback className="text-xs">{getInitials(assignee.name)}</AvatarFallback>
            </Avatar>
            <span data-testid={`text-assignee-${id}`}>{assignee.name}</span>
          </div>
        )}
        {dueDate && (
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span data-testid={`text-due-date-${id}`}>{dueDate}</span>
          </div>
        )}
        {location && (
          <div className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            <span data-testid={`text-location-${id}`}>{location}</span>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
