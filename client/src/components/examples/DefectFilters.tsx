import { DefectFilters } from "../defect-filters";

export default function DefectFiltersExample() {
  return (
    <div className="p-4 max-w-sm">
      <DefectFilters onReset={() => console.log("Filters reset")} />
    </div>
  );
}
