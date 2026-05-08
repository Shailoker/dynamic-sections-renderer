import { useState, useCallback } from "react";
import { Plus, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSections } from "@/hooks/useSections";
import SectionList from "@/components/SectionList";
import SectionForm from "@/components/SectionForm";
import DeleteConfirmDialog from "@/components/DeleteConfirmDialog";
import type { Section, SectionFormData } from "@/types/section";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

const Index = () => {
  const { sections, createSection, updateSection, deleteSection } = useSections();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<Section | null>(null);
  const [deletingSection, setDeletingSection] = useState<Section | null>(null);

  const handleCreate = useCallback(() => {
    setEditingSection(null);
    setIsFormOpen(true);
  }, []);

  const handleEdit = useCallback((section: Section) => {
    setEditingSection(section);
    setIsFormOpen(true);
  }, []);

  const handleDelete = useCallback((section: Section) => {
    setDeletingSection(section);
  }, []);

  const handleFormClose = useCallback(() => {
    setIsFormOpen(false);
    setEditingSection(null);
  }, []);

  const handleFormSubmit = useCallback(
    (data: SectionFormData) => {
      if (editingSection) {
        updateSection(editingSection.id, data);
        toast.success("Section updated successfully");
      } else {
        createSection(data);
        toast.success("Section created successfully");
      }
      handleFormClose();
    },
    [editingSection, createSection, updateSection, handleFormClose]
  );

  const handleDeleteConfirm = useCallback(() => {
    if (deletingSection) {
      deleteSection(deletingSection.id);
      toast.success("Section deleted successfully");
      setDeletingSection(null);
    }
  }, [deletingSection, deleteSection]);

  const handleDeleteClose = useCallback(() => {
    setDeletingSection(null);
  }, []);

  
  return (
    <div className="min-h-screen bg-background">
      <Toaster position="top-right" />

      <div className="container max-w-5xl py-8 px-4">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Database className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground tracking-tight">
                Dynamic Sections
              </h1>
              <p className="text-sm text-muted-foreground">
                Create and manage custom table sections
              </p>
            </div>
          </div>
          <Button onClick={handleCreate} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Section
          </Button>
        </header>

        {/* Stats */}
        {sections.length > 0 && (
          <div className="flex items-center gap-4 mb-6 text-sm text-muted-foreground">
            <span>{sections.length} section{sections.length !== 1 ? "s" : ""}</span>
            <span>·</span>
            <span>
              {sections.reduce((acc, s) => acc + s.rows.length, 0)} total rows
            </span>
          </div>
        )}

        {/* Section List */}
        <SectionList
          sections={sections}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>

      {/* Form Dialog */}
      <SectionForm
        open={isFormOpen}
        onClose={handleFormClose}
        onSubmit={handleFormSubmit}
        initialData={editingSection}
      />

      {/* Delete Confirmation */}
      <DeleteConfirmDialog
        open={Boolean(deletingSection)}
        onClose={handleDeleteClose}
        onConfirm={handleDeleteConfirm}
        title={deletingSection?.title ?? ""}
      />
    </div>
  );
};

export default Index;
