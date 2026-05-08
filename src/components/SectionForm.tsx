import { useState, useCallback, useEffect } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Section, Column, Row, SectionFormData } from "@/types/section";

interface SectionFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: SectionFormData) => void;
  initialData?: Section | null;
}

function generateRowId(): string {
  return `row-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function generateColumnKey(): string {
  return `col_${Math.random().toString(36).slice(2, 7)}`;
}

export default function SectionForm({
  open,
  onClose,
  onSubmit,
  initialData,
}: SectionFormProps) {
  const [title, setTitle] = useState("");
  const [columns, setColumns] = useState<Column[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isEditing = Boolean(initialData);

  useEffect(() => {
    if (open) {
      if (initialData) {
        setTitle(initialData.title);
        setColumns([...initialData.columns]);
        setRows(initialData.rows.map((row) => ({ ...row })));
      } else {
        setTitle("");
        setColumns([{ key: generateColumnKey(), label: "" }]);
        setRows([{ id: generateRowId() }]);
      }
      setErrors({});
    }
  }, [open, initialData]);

  const addColumn = useCallback(() => {
    setColumns((prev) => [...prev, { key: generateColumnKey(), label: "" }]);
  }, []);

  const removeColumn = useCallback((index: number) => {
    setColumns((prev) => {
      const removed = prev[index];
      const newColumns = prev.filter((_, i) => i !== index);
      // Clean up row data for removed column
      setRows((prevRows) =>
        prevRows.map((row) => {
          const newRow = { ...row };
          delete newRow[removed.key];
          return newRow;
        })
      );
      return newColumns;
    });
  }, []);

  const updateColumn = useCallback(
    (index: number, field: "key" | "label", value: string) => {
      setColumns((prev) => {
        const updated = [...prev];
        const oldKey = updated[index].key;
        updated[index] = { ...updated[index], [field]: value };

        // If key changed, update row data
        if (field === "key" && oldKey !== value) {
          setRows((prevRows) =>
            prevRows.map((row) => {
              const newRow = { ...row };
              if (oldKey in newRow) {
                newRow[value] = newRow[oldKey];
                delete newRow[oldKey];
              }
              return newRow;
            })
          );
        }

        return updated;
      });
    },
    []
  );

  const addRow = useCallback(() => {
    setRows((prev) => [...prev, { id: generateRowId() }]);
  }, []);

  const removeRow = useCallback((rowId: string) => {
    setRows((prev) => prev.filter((row) => row.id !== rowId));
  }, []);

  const updateRowCell = useCallback((rowId: string, columnKey: string, value: string) => {
    setRows((prev) =>
      prev.map((row) => (row.id === rowId ? { ...row, [columnKey]: value } : row))
    );
  }, []);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = "Title is required";
    }

    const validColumns = columns.filter((col) => col.label.trim());
    if (validColumns.length === 0) {
      newErrors.columns = "At least one column with a label is required";
    }

    // Check for duplicate keys
    const keys = columns.map((c) => c.key).filter(Boolean);
    const uniqueKeys = new Set(keys);
    if (keys.length !== uniqueKeys.size) {
      newErrors.columns = "Column keys must be unique";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    // Filter out empty columns and clean up rows
    const validColumns = columns.filter((col) => col.label.trim());
    const validColumnKeys = new Set(validColumns.map((c) => c.key));

    const cleanedRows = rows.map((row) => {
      const cleanedRow: Row = { id: row.id };
      validColumns.forEach((col) => {
        if (row[col.key] !== undefined) {
          cleanedRow[col.key] = row[col.key];
        }
      });
      return cleanedRow;
    });

    onSubmit({
      title: title.trim(),
      columns: validColumns,
      rows: cleanedRows,
    });
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-3xl h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Section" : "Create New Section"}</DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-4" type="always">
          <div className="space-y-6 py-4">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Section Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter section title"
                className={errors.title ? "border-destructive" : ""}
              />
              {errors.title && (
                <p className="text-sm text-destructive">{errors.title}</p>
              )}
            </div>

            {/* Columns */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Columns</Label>
                <Button type="button" variant="outline" size="sm" onClick={addColumn}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add Column
                </Button>
              </div>
              {errors.columns && (
                <p className="text-sm text-destructive">{errors.columns}</p>
              )}
              <div className="space-y-2">
                {columns.map((column, index) => (
                  <div key={column.key} className="flex items-center gap-2">
                    <Input
                      value={column.key}
                      onChange={(e) => updateColumn(index, "key", e.target.value)}
                      placeholder="Key (e.g., name)"
                      className="flex-1 font-mono text-sm"
                    />
                    <Input
                      value={column.label}
                      onChange={(e) => updateColumn(index, "label", e.target.value)}
                      placeholder="Label (e.g., Full Name)"
                      className="flex-1"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeColumn(index)}
                      disabled={columns.length === 1}
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Rows */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Row Data</Label>
                <Button type="button" variant="outline" size="sm" onClick={addRow}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add Row
                </Button>
              </div>

              {columns.filter((c) => c.label.trim()).length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center border border-dashed rounded-lg">
                  Define at least one column to add row data
                </p>
              ) : rows.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center border border-dashed rounded-lg">
                  No rows yet. Click "Add Row" to add data.
                </p>
              ) : (
                <div className="space-y-3">
                  {rows.map((row, rowIndex) => (
                    <div
                      key={row.id}
                      className="p-3 border rounded-lg bg-muted/30 space-y-2"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-muted-foreground">
                          Row {rowIndex + 1}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeRow(row.id)}
                          className="h-6 px-2 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3 w-3 mr-1" />
                          Remove
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {columns
                          .filter((col) => col.label.trim())
                          .map((column) => (
                            <div key={column.key} className="space-y-1">
                              <Label className="text-xs text-muted-foreground">
                                {column.label}
                              </Label>
                              <Input
                                value={String(row[column.key] ?? "")}
                                onChange={(e) =>
                                  updateRowCell(row.id, column.key, e.target.value)
                                }
                                placeholder={`Enter ${column.label.toLowerCase()}`}
                                className="h-8 text-sm"
                              />
                            </div>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="mt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit}>
            {isEditing ? "Save Changes" : "Create Section"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
