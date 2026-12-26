import { useEffect, useState, type ReactNode } from "react";
import { Button } from "./Button";

export function SearchBar({
  value,
  onChange,
  placeholder = "Search...",
  disabled = false,
  loading = false,
  debounce = 0,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  debounce?: number;
}) {
  const [draft, setDraft] = useState(value);

  useEffect(() => setDraft(value), [value]);
  useEffect(() => {
    if (draft === value) return;
    const timer = setTimeout(() => onChange(draft), debounce);
    return () => clearTimeout(timer);
  }, [draft, value, onChange, debounce]);

  return (
    <div className="sph-search">
      <input
        aria-label={placeholder}
        placeholder={placeholder}
        value={draft}
        disabled={disabled}
        onChange={(e) => setDraft(e.target.value)}
      />
      {loading && <span role="status">…</span>}
      {draft && (
        <Button
          variant="ghost"
          aria-label="Clear search"
          onClick={() => {
            setDraft("");
            onChange("");
          }}
        >
          ×
        </Button>
      )}
    </div>
  );
}

export function PillTabs({
  items,
  value,
  onChange,
}: {
  items: { id: string; label: string; count?: number; icon?: ReactNode }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="sph-tabs" aria-label="Filter records">
      {items.map((item) => (
        <button
          type="button"
          key={item.id}
          className={`sph-tab${value === item.id ? " active" : ""}`}
          aria-pressed={value === item.id}
          onClick={() => onChange(item.id)}
        >
          {item.icon}
          {item.label}
          {item.count !== undefined && (
            <span className="sph-tab-count">{item.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="sph-page-header">
      <div>
        <h1 className="sph-title">{title}</h1>
        {description && <p className="sph-subtitle">{description}</p>}
      </div>
      <div className="sph-controls">{actions}</div>
    </div>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  return <span className="sph-status Diterima">{children}</span>;
}
