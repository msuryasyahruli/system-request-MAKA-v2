export function Pagination({
  page,
  totalPages,
  totalRecords,
  pageSize,
  onChange,
  onPageSizeChange,
}: {
  page: number;
  totalPages: number;
  totalRecords: number;
  pageSize: number;
  onChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
}) {
  const pages = Array.from(new Set([1, page - 1, page, page + 1, totalPages]))
    .filter((n) => n > 0 && n <= totalPages)
    .sort((a, b) => a - b);

  return (
    <div className="sph-footer">
      <span>
        Showing {totalRecords ? (page - 1) * pageSize + 1 : 0} to{" "}
        {Math.min(page * pageSize, totalRecords)} of {totalRecords} entries
      </span>
      {onPageSizeChange && (
        <label>
          Rows{" "}
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
          >
            {[5, 10, 25, 50].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      )}
      <nav className="sph-pagination" aria-label="Pagination">
        <button
          className="sph-page-btn"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          Previous
        </button>
        {pages.map((n, i) => (
          <span key={n}>
            {i > 0 && n > pages[i - 1] + 1 && <span> … </span>}
            <button
              className={`sph-page-btn${n === page ? " active" : ""}`}
              aria-current={n === page ? "page" : undefined}
              onClick={() => onChange(n)}
            >
              {n}
            </button>
          </span>
        ))}
        <button
          className="sph-page-btn"
          disabled={!totalPages || page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          Next
        </button>
      </nav>
    </div>
  );
}
