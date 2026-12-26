import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import data from "../../../assets/data/sparepartDashboard.json";
import { DataTable, type Column } from "../../../components/ui/DataTable";
import {
  SearchBar,
  PillTabs,
  PageHeader,
  Badge,
} from "../../../components/ui/Controls";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { Pagination } from "../../../components/ui/Pagination";

type Order = (typeof data.orders)[number];

const columns: Column<Order>[] = [
  { id: "kode", header: "PO", render: (r) => r.kode, sortValue: (r) => r.kode },
  { id: "tanggal", header: "Date", render: (r) => r.tanggal },
  {
    id: "supplier",
    header: "Supplier",
    render: (r) => r.supplier,
    sortValue: (r) => r.supplier,
  },
  {
    id: "sparepart",
    header: "Part",
    render: (r) => r.sparepart,
    sortValue: (r) => r.sparepart,
  },
  {
    id: "qty",
    header: "Quantity",
    render: (r) => `${r.qty} ${r.unit}`,
    sortValue: (r) => r.qty,
  },
  { id: "status", header: "Status", render: (r) => <Badge>{r.status}</Badge> },
];

export default function PartsOrders() {
  const { language } = useOutletContext<{ language: string }>();
  const english = language === "EN";
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("Semua");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [selected, setSelected] = useState<Order | null>(null);
  const rows = data.orders.filter(
    (r) =>
      (tab === "Semua" || r.status === tab) &&
      `${r.kode} ${r.supplier} ${r.sparepart}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );

  return (
    <>
      <PageHeader
        title={english ? "Parts orders" : "Pemesanan suku cadang"}
        description={
          english
            ? "Ordering, receiving, and shipping records"
            : "Ringkasan penerimaan, pemesanan, dan pengiriman barang"
        }
      />
      <section className="sph-kpi-grid">
        {data.kpis.map((k) => (
          <article key={k.id} className={`sph-kpi-card tone-${k.tone}`}>
            <span className="sph-kpi-label">
              {english ? k.labelEn : k.label}
            </span>
            <strong className="sph-kpi-value">{k.value}</strong>
            <span className="sph-subtitle">{english ? k.metaEn : k.meta}</span>
          </article>
        ))}
      </section>
      <section className="sph-table-card">
        <div className="sph-toolbar">
          <PillTabs
            value={tab}
            onChange={(v) => {
              setTab(v);
              setPage(1);
            }}
            items={["Semua", "Diterima", "Dikirim", "Dipesan"].map((id) => ({
              id,
              label: id,
              count: data.orders.filter(
                (r) => id === "Semua" || r.status === id,
              ).length,
            }))}
          />
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder={
              english
                ? "Search code, supplier, sparepart..."
                : "Cari kode, supplier, sparepart..."
            }
          />
        </div>
        <DataTable
          rows={rows.slice((page - 1) * size, page * size)}
          columns={columns}
          rowKey={(r) => r.id}
          actions={(row) => (
            <Button variant="outline" onClick={() => setSelected(row)}>
              Detail
            </Button>
          )}
          footer={
            <Pagination
              page={page}
              totalPages={Math.ceil(rows.length / size)}
              totalRecords={rows.length}
              pageSize={size}
              onChange={setPage}
              onPageSizeChange={(n) => {
                setSize(n);
                setPage(1);
              }}
            />
          }
        />
      </section>
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={`Detail ${selected?.kode ?? ""}`}
      >
        {selected && (
          <dl>
            {Object.entries(selected).map(([key, value]) => (
              <div key={key}>
                <dt>{key}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </Modal>
    </>
  );
}
