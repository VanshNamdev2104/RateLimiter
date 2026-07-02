import { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "./EmptyState";

export interface ColumnDef<T> {
  id: string;
  header: ReactNode;
  cell: (item: T) => ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  loading?: boolean;
  page?: number;
  limit?: number;
  total?: number;
  onPageChange?: (page: number) => void;
  emptyTitle?: string;
  emptyDescription?: string;
}

export default function DataTable<T>({
  data,
  columns,
  loading = false,
  page = 1,
  limit = 10,
  total = 0,
  onPageChange,
  emptyTitle = "No records found",
  emptyDescription = "There are no entries recorded in this dataset.",
}: DataTableProps<T>) {
  const totalPages = Math.ceil(total / limit) || 1;
  const startIdx = (page - 1) * limit + 1;
  const endIdx = Math.min(page * limit, total);

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border/80 bg-card/35 backdrop-blur-xl overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow>
              {columns.map((col) => (
                <TableHead key={col.id} className="text-xs font-semibold py-3">
                  {col.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              // Display skeleton rows during loader
              Array.from({ length: limit }).map((_, rIdx) => (
                <TableRow key={rIdx} className="hover:bg-transparent">
                  {columns.map((col) => (
                    <TableCell key={col.id} className="py-4">
                      <Skeleton className="h-4 w-5/6" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : data.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns.length} className="h-48 py-8 text-center">
                  <EmptyState title={emptyTitle} description={emptyDescription} compact />
                </TableCell>
              </TableRow>
            ) : (
              data.map((item, itemIdx) => (
                <TableRow key={itemIdx} className="hover:bg-accent/20 transition-colors duration-150">
                  {columns.map((col) => (
                    <TableCell key={col.id} className="py-3 text-sm">
                      {col.cell(item)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      {onPageChange && total > 0 && (
        <div className="flex items-center justify-between px-2 py-1 text-xs text-muted-foreground select-none">
          <div>
            Showing <span className="font-semibold text-foreground">{startIdx}</span> to{" "}
            <span className="font-semibold text-foreground">{endIdx}</span> of{" "}
            <span className="font-semibold text-foreground">{total}</span> entries
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1 || loading}
              className="h-8 w-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs">
              Page <span className="font-semibold text-foreground">{page}</span> of{" "}
              <span className="font-semibold text-foreground">{totalPages}</span>
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages || loading}
              className="h-8 w-8"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
