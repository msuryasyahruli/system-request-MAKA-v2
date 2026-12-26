import { useMemo, useState, type ReactNode } from "react";
import { Button } from "./Button";

export interface Column<T> {
  id: string;
  header: string;
  render: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  loading = false,
  error,
  onRetry,
  actions,
  selected,
  onSelect,
  footer,
}: {
  rows: T[];
  columns: Column<T>[];
  rowKey: (row: T) => string | number;
  loading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  actions?: (row: T) => ReactNode;
  selected?: Set<string | number>;
  onSelect?: (keys: Set<string | number>) => void;
  footer?: ReactNode;
}) {
  const [sort, setSort] = useState<{ id: string; direction: number } | null>(
    null,
  );

  const sorted = useMemo(() => {
    const column = columns.find((c) => c.id === sort?.id);
    return column?.sortValue
      ? [...rows].sort((a, b) => {
          const av = column.sortValue!(a),
            bv = column.sortValue!(b);
          return (
            (typeof av === "number" && typeof bv === "number"
              ? av - bv
              : String(av).localeCompare(String(bv))) * (sort?.direction ?? 1)
          );
        })
      : rows;
  }, [rows, columns, sort]);

  const span = columns.length + Number(!!actions) + Number(!!onSelect);

  return (
    <>
      <div
        className="sph-table-wrap"
        tabIndex={0}
        aria-label="Scrollable data table"
      >
        <table className="sph-table">
          <thead>
            <tr>
              {onSelect && <th>Select</th>}
              {columns.map((c) => (
                <th
                  key={c.id}
                  aria-sort={
                    sort?.id === c.id
                      ? sort.direction === 1
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                >
                  {c.sortValue ? (
                    <button
                      className="ui-sort"
                      onClick={() =>
                        setSort({
                          id: c.id,
                          direction: sort?.id === c.id ? -sort.direction : 1,
                        })
                      }
                    >
                      {c.header} ↕
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              ))}
              {actions && <th>Action</th>}
            </tr>
          </thead>
          <tbody>
            {error ? (
              <tr>
                <td colSpan={span}>
                  <div role="alert">
                    {error.message}{" "}
                    <Button variant="outline" onClick={onRetry}>
                      Retry
                    </Button>
                  </div>
                </td>
              </tr>
            ) : loading ? (
              Array.from({ length: 5 }, (_, i) => (
                <tr key={i}>
                  <td colSpan={span}>
                    <span className="ui-skeleton" aria-label="Loading records">
                      &nbsp;
                    </span>
                  </td>
                </tr>
              ))
            ) : sorted.length ? (
              sorted.map((row) => (
                <tr key={rowKey(row)}>
                  {onSelect && (
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Select ${rowKey(row)}`}
                        checked={selected?.has(rowKey(row)) ?? false}
                        onChange={(e) => {
                          const next = new Set(selected);
                          if (e.target.checked) next.add(rowKey(row));
                          else next.delete(rowKey(row));
                          onSelect(next);
                        }}
                      />
                    </td>
                  )}
                  {columns.map((c) => (
                    <td key={c.id}>{c.render(row)}</td>
                  ))}
                  {actions && <td>{actions(row)}</td>}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={span} className="ui-empty">
                  No data found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {footer}
    </>
  );
}
