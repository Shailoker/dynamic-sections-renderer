import { memo } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import GenericTable from "./GenericTable";
import type { Section } from "@/types/section";

interface SectionCardProps {
  section: Section;
  onEdit: (section: Section) => void;
  onDelete: (section: Section) => void;
}

const SectionCard = memo(function SectionCard({
  section,
  onEdit,
  onDelete,
}: SectionCardProps) {
  return (
    <Card className="overflow-hidden max-h-[500px] flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 shrink-0">
        <CardTitle className="text-xl font-semibold">{section.title}</CardTitle>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(section)}
            className="gap-1.5"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDelete(section)}
            className="gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        <div className="text-xs text-muted-foreground mb-3">
          {section.columns.length} columns · {section.rows.length} rows
        </div>
        <GenericTable columns={section.columns} rows={section.rows} />
      </CardContent>
    </Card>
  );
});

export default SectionCard;
