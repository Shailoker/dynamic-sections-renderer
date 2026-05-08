import { memo } from "react";
import { FolderOpen } from "lucide-react";
import SectionCard from "./SectionCard";
import type { Section } from "@/types/section";

interface SectionListProps {
  sections: Section[];
  onEdit: (section: Section) => void;
  onDelete: (section: Section) => void;
}

const SectionList = memo(function SectionList({
  sections,
  onEdit,
  onDelete,
}: SectionListProps) {
  if (sections.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground border border-dashed rounded-lg bg-muted/10">
        <FolderOpen className="h-12 w-12 mb-4 opacity-50" />
        <p className="text-lg font-medium">No sections yet</p>
        <p className="text-sm">Create your first section to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {sections.map((section) => (
        <SectionCard
          key={section.id}
          section={section}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
});

export default SectionList;
