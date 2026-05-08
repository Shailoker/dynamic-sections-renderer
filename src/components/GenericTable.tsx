import { memo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Column, Row } from "@/types/section";

interface GenericTableProps {
  columns: Column[];
  rows: Row[];
}

const GenericTable = memo(function GenericTable({ columns, rows }: GenericTableProps) {
  if (columns.length === 0) {
    return (
      <div className="flex items-center justify-center py-8 text-muted-foreground border border-dashed rounded-lg bg-muted/10">
        No columns defined for this table
      </div>
    );
  }

  return (
    <div className="border rounded-lg overflow-auto max-h-[400px]">
      <Table className="min-w-max">
        <TableHeader className="sticky top-0 bg-muted z-10">
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            {columns.map((column) => (
              <TableHead key={column.key} className="font-semibold text-foreground whitespace-nowrap">
                {column.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-24 text-center text-muted-foreground"
              >
                No data available
              </TableCell>
            </TableRow>
          ) : (
            rows.map((row) => (
              <TableRow key={row.id} className="hover:bg-muted/30 transition-colors">
                {columns.map((column) => (
                  <TableCell key={`${row.id}-${column.key}`} className="whitespace-nowrap">
                    {formatCellValue(row[column.key])}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
});

function formatCellValue(value: unknown): React.ReactNode {
  if (value === null || value === undefined || value === "") {
    return <span className="text-muted-foreground/50">—</span>;
  }
  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
}

export default GenericTable;
