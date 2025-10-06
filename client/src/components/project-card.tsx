import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Calendar, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ProjectCardProps {
  id: string;
  name: string;
  description: string;
  defectCount: number;
  teamSize: number;
  deadline?: string;
  onClick?: () => void;
}

export function ProjectCard({
  id,
  name,
  description,
  defectCount,
  teamSize,
  deadline,
  onClick,
}: ProjectCardProps) {
  return (
    <Card className="hover-elevate cursor-pointer" onClick={onClick} data-testid={`card-project-${id}`}>
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-md">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg" data-testid={`text-project-name-${id}`}>{name}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1" data-testid={`text-project-description-${id}`}>
                {description}
              </p>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardFooter className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Badge variant="outline" data-testid={`badge-defect-count-${id}`}>
            {defectCount} {defectCount === 1 ? 'дефект' : 'дефектов'}
          </Badge>
        </div>
        <div className="flex items-center gap-1">
          <Users className="h-4 w-4" />
          <span data-testid={`text-team-size-${id}`}>{teamSize}</span>
        </div>
        {deadline && (
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span data-testid={`text-deadline-${id}`}>{deadline}</span>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
