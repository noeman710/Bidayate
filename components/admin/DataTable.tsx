"use client";

import {
  columnVisibilityFeature,
  createPaginatedRowModel,
  createSortedRowModel,
  FlexRender,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronsUpDown,
  Columns3,
  Search,
  SearchX,
} from "lucide-react";
import { useId, useMemo, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/shadcn/input-group";
import { Label } from "@/components/shadcn/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shadcn/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/shadcn/table";
import { pageSizes } from "@/content/staff";
import { common, fill } from "@/messages/staff";
import { cn } from "cn";
import { Nothing } from "./Nothing";
import { useKept } from "./preview";

const features = tableFeatures({
  columnVisibilityFeature,
  rowPaginationFeature,
  rowSortingFeature,
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
});

export type Column<T> = {
  id: string;
  label: string;
  /** What the column sorts by, and shows when there is no `cell`. */
  value: (row: T) => string | number;
  cell?: (row: T) => ReactNode;
  /** The main column can't be hidden. */
  main?: boolean;
  /** For buttons: no sorting, and the label is only read aloud. */
  actions?: boolean;
  /** For example `hidden md:table-cell` to leave a column out on small screens. */
  className?: string;
};
export type Filter<T> = {
  id: string;
  label: string;
  options: Record<string, string>;
  value: (row: T) => string;
};

const anything = "all";

type View = {
  search: string;
  filters: Record<string, string>;
  sorting: SortingState;
  pagination: { pageIndex: number; pageSize: number };
  hidden: Record<string, boolean>;
};
const fresh: View = {
  search: "",
  filters: {},
  sorting: [],
  pagination: { pageIndex: 0, pageSize: pageSizes[0] },
  hidden: {},
};

/** A searchable, filterable, sortable table. It keeps its search and page while staff open an entry and come back. */
export function DataTable<T extends { id: string }>({
  id,
  rows,
  columns,
  filters = [],
  search,
  find,
  empty,
}: {
  id: string;
  rows: T[];
  columns: Column<T>[];
  filters?: Filter<T>[];
  /** Placeholder and label of the search field. */
  search: string;
  /** The text of an entry that the search looks through. */
  find: (row: T) => string;
  /** Shown when there is nothing at all. */
  empty?: ComponentProps<typeof Nothing>;
}) {
  const [view, setView] = useKept<View>(`table-${id}`, fresh);
  const update = (patch: Partial<View>) =>
    setView({ ...view, pagination: { ...view.pagination, pageIndex: 0 }, ...patch });
  const sizeId = useId();

  const term = view.search.trim().toLowerCase();
  const data = useMemo(
    () =>
      rows.filter(
        (row) =>
          (!term || find(row).toLowerCase().includes(term)) &&
          filters.every((filter) => !view.filters[filter.id] || filter.value(row) === view.filters[filter.id]),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `find` and `filters` are fixed for each screen
    [rows, term, view.filters],
  );
  const definitions = useMemo(
    () =>
      columns.map((column): ColumnDef<typeof features, T> => ({
        id: column.id,
        header: column.label,
        accessorFn: column.value,
        enableSorting: !column.actions,
        enableHiding: !column.main && !column.actions,
        sortFn: (a, b) => {
          const [x, y] = [column.value(a.original), column.value(b.original)];
          return typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "en");
        },
        cell: ({ row }) => (column.cell ? column.cell(row.original) : column.value(row.original)),
      })),
    [columns],
  );
  // A shorter list can leave the kept page number past the end.
  const lastPage = Math.max(0, Math.ceil(data.length / view.pagination.pageSize) - 1);
  const pagination = { ...view.pagination, pageIndex: Math.min(view.pagination.pageIndex, lastPage) };
  const table = useTable({
    features,
    data,
    columns: definitions,
    getRowId: (row) => row.id,
    state: { sorting: view.sorting, pagination, columnVisibility: view.hidden },
    onSortingChange: (next) => update({ sorting: typeof next === "function" ? next(view.sorting) : next }),
    onPaginationChange: (next) => update({ pagination: typeof next === "function" ? next(pagination) : next }),
    onColumnVisibilityChange: (next) => update({ hidden: typeof next === "function" ? next(view.hidden) : next }),
  });
  const styles = Object.fromEntries(columns.map((column) => [column.id, column.className]));
  const narrowed = Boolean(term) || Object.values(view.filters).some(Boolean);

  if (!rows.length && empty) return <Nothing {...empty} />;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <InputGroup className="h-11 w-full rounded-full shadow-none sm:w-72">
          <InputGroupAddon>
            <Search aria-hidden />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label={search}
            placeholder={search}
            value={view.search}
            onChange={(event) => update({ search: event.target.value })}
          />
        </InputGroup>
        {filters.map((filter) => (
          <Select
            key={filter.id}
            value={view.filters[filter.id] || anything}
            onValueChange={(value) =>
              update({ filters: { ...view.filters, [filter.id]: value === anything ? "" : value } })
            }
          >
            <SelectTrigger aria-label={filter.label} data-filter={filter.id} className="rounded-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={anything} data-option="">
                {filter.label}: {common.all}
              </SelectItem>
              {Object.entries(filter.options).map(([value, label]) => (
                <SelectItem key={value} value={value} data-option={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ))}
        {narrowed && (
          <Button variant="link" onClick={() => update({ search: "", filters: {} })}>
            {common.clearFilters}
          </Button>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="ml-auto hidden md:inline-flex">
              <Columns3 aria-hidden />
              {common.columns}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {table
              .getAllColumns()
              .filter((column) => column.getCanHide())
              .map((column) => (
                <DropdownMenuCheckboxItem
                  key={column.id}
                  checked={column.getIsVisible()}
                  onCheckedChange={(value) => column.toggleVisibility(Boolean(value))}
                >
                  {String(column.columnDef.header)}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {data.length ? (
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted();
                  const label = String(header.column.columnDef.header);
                  const SortIcon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ChevronsUpDown;
                  return (
                    <TableHead
                      key={header.id}
                      className={styles[header.column.id]}
                      aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
                    >
                      {header.column.getCanSort() ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="-mx-3 text-muted-foreground"
                          title={fill(common.sortBy, { name: label })}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {label}
                          <SortIcon aria-hidden className={cn("size-3.5", !sorted && "opacity-50")} />
                        </Button>
                      ) : (
                        <span className="sr-only">{label}</span>
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className={styles[cell.column.id]}>
                    <FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <Nothing icons={[SearchX]} title={common.noResults} lead={common.noResultsLead}>
          <Button variant="secondary" onClick={() => update({ search: "", filters: {} })}>
            {common.clearFilters}
          </Button>
        </Nothing>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm">
        <p className="text-muted-foreground" role="status">
          {fill(common.results, { count: data.length })}
        </p>
        {rows.length > pageSizes[0] && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="hidden items-center gap-2 sm:flex">
              <Label htmlFor={sizeId}>{common.perPage}</Label>
              <Select
                value={String(pagination.pageSize)}
                onValueChange={(size) => update({ pagination: { pageIndex: 0, pageSize: Number(size) } })}
              >
                <SelectTrigger size="sm" id={sizeId}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pageSizes.map((size) => (
                    <SelectItem key={size} value={String(size)}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <span>{fill(common.page, { page: pagination.pageIndex + 1, total: lastPage + 1 })}</span>
            <div className="flex gap-1">
              {(
                [
                  [common.firstPage, ChevronsLeft, 0, pagination.pageIndex > 0],
                  [common.previousPage, ChevronLeft, pagination.pageIndex - 1, pagination.pageIndex > 0],
                  [common.nextPage, ChevronRight, pagination.pageIndex + 1, pagination.pageIndex < lastPage],
                  [common.lastPage, ChevronsRight, lastPage, pagination.pageIndex < lastPage],
                ] as const
              ).map(([label, Glyph, pageIndex, enabled]) => (
                <Button
                  key={label}
                  variant="outline"
                  size="icon-sm"
                  aria-label={label}
                  disabled={!enabled}
                  onClick={() => update({ pagination: { ...pagination, pageIndex } })}
                >
                  <Glyph aria-hidden />
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
