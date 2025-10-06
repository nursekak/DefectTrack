import { DefectStatusBadge } from "../defect-status-badge";

export default function DefectStatusBadgeExample() {
  return (
    <div className="flex flex-wrap gap-2 p-4">
      <DefectStatusBadge status="new" />
      <DefectStatusBadge status="in_progress" />
      <DefectStatusBadge status="review" />
      <DefectStatusBadge status="closed" />
      <DefectStatusBadge status="cancelled" />
    </div>
  );
}
