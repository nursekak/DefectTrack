import { PriorityBadge } from "../priority-badge";

export default function PriorityBadgeExample() {
  return (
    <div className="flex flex-wrap gap-2 p-4">
      <PriorityBadge priority="high" />
      <PriorityBadge priority="medium" />
      <PriorityBadge priority="low" />
    </div>
  );
}
