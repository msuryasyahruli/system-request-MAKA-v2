import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Modal } from "react-bootstrap";
import dashboardData from "../assets/data/sparepartDashboard.json";

const TABS = ["Semua", "Diterima", "Dikirim", "Dipesan"] as const;
type Tab = (typeof TABS)[number];
type Order = (typeof dashboardData.orders)[number];

const ICON_PATHS: Record<string, ReactNode> = {
  brand: (
    <>
      <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z" />
      <path d="M3 7l9 5 9-5M12 12v10" />
    </>
  ),
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  order: (
    <>
      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <path d="M9 12h6M9 16h4" />
    </>
  ),
  receive: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </>
  ),
  truck: (
    <>
      <rect x="1" y="3" width="15" height="13" rx="1.5" />
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </>
  ),
  layers: (
    <>
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 12 12 17 22 12" />
      <polyline points="2 17 12 22 22 17" />
    </>
  ),
  users: (
    <>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
    </>
  ),
  box: (
    <>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  alert: (
    <>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <line x1="20" y1="20" x2="16" y2="16" />
    </>
  ),
  plus: (
    <>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </>
  ),
  download: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2" />
    </>
  ),
  moon: <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />,
};

const KPI_ICON_MAP: Record<string, string> = {
  total_pemesanan: "box",
  barang_diterima: "check",
  dalam_pengiriman: "truck",
  stok_menipis: "alert",
};

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}



export default function SparepartDashboard() {
  const [darkMode, setDarkMode] = useState(false);
  const [lang, setLang] = useState("ID");
  const [activeNav, setActiveNav] = useState("Dashboard");
  const [activeTab, setActiveTab] = useState<Tab>("Semua");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const isEn = lang === "EN";

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return dashboardData.orders.filter((item) => {
      const matchTab = activeTab === "Semua" || item.status === activeTab;
      if (!matchTab) return false;
      if (!query) return true;
      return (
        item.kode.toLowerCase().includes(query) ||
        item.supplier.toLowerCase().includes(query) ||
        item.sparepart.toLowerCase().includes(query)
      );
    });
  }, [activeTab, search]);

  return (
    <div className={`sph-shell${darkMode ? " sph-dark" : ""}`}>
      <aside className="sph-sidebar">
        <div className="sph-brand">
          <div className="sph-logo-mark">
            <Icon name="brand" size={20} />
          </div>
          <div>
            <div className="sph-brand-title">SparePart Hub</div>
            <div className="sph-brand-sub">Warehouse Ops</div>
          </div>
        </div>

        <nav className="sph-nav-wrap" aria-label="Sidebar Navigation">
          <div>
            <div className="sph-nav-label">{isEn ? "MAIN MENU" : "MENU UTAMA"}</div>
            {[
              { id: "Dashboard", label: "Dashboard", icon: "dashboard" },
              { id: "Pemesanan", label: isEn ? "Orders" : "Pemesanan", icon: "order", badge: "15" },
              { id: "Penerimaan", label: isEn ? "Receiving" : "Penerimaan", icon: "receive" },
              { id: "Pengiriman", label: isEn ? "Shipping" : "Pengiriman", icon: "truck" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`sph-nav-item${activeNav === item.id ? " active" : ""}`}
                onClick={() => setActiveNav(item.id)}
              >
                {activeNav === item.id && <span className="sph-nav-indicator" />}
                <Icon name={item.icon} />
                <span>{item.label}</span>
                {item.badge && <span className="sph-nav-badge">{item.badge}</span>}
              </button>
            ))}
          </div>

          <div>
            <div className="sph-nav-label">MASTER DATA</div>
            {[
              { id: "Katalog", label: isEn ? "Sparepart Catalog" : "Katalog Sparepart", icon: "layers" },
              { id: "Supplier", label: "Supplier", icon: "users" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`sph-nav-item${activeNav === item.id ? " active" : ""}`}
                onClick={() => setActiveNav(item.id)}
              >
                {activeNav === item.id && <span className="sph-nav-indicator" />}
                <Icon name={item.icon} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </nav>

        <div className="sph-user-footer">
          <div className="sph-user-card">
            <div className="sph-avatar">AG</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Admin Gudang</div>
              <div style={{ fontSize: 11, color: "var(--sph-text-muted)" }}>admin@sparepart.id</div>
            </div>
          </div>
        </div>
      </aside>

      <div className="sph-main">
        <header className="sph-topbar">
          <div className="sph-breadcrumb">
            <span style={{ color: "var(--sph-text-muted)" }}>Workspace</span>
            <span style={{ color: "var(--sph-text-light)" }}>/</span>
            <span style={{ fontWeight: 600 }}>{activeNav}</span>
          </div>

          <div className="sph-controls">
            <div className="sph-segmented">
              <button
                type="button"
                className={`sph-seg-btn${!darkMode ? " active" : ""}`}
                onClick={() => setDarkMode(false)}
              >
                <Icon name="sun" size={13} />
                <span>{isEn ? "Light" : "Terang"}</span>
              </button>
              <button
                type="button"
                className={`sph-seg-btn${darkMode ? " active" : ""}`}
                onClick={() => setDarkMode(true)}
              >
                <Icon name="moon" size={13} />
                <span>{isEn ? "Dark" : "Gelap"}</span>
              </button>
            </div>

            <div className="sph-segmented">
              <button
                type="button"
                className={`sph-seg-btn${lang === "ID" ? " active" : ""}`}
                onClick={() => setLang("ID")}
              >
                ID
              </button>
              <button
                type="button"
                className={`sph-seg-btn${lang === "EN" ? " active" : ""}`}
                onClick={() => setLang("EN")}
              >
                EN
              </button>
            </div>

            <button type="button" className="sph-icon-btn" aria-label="Notifications">
              <Icon name="bell" size={16} />
            </button>
          </div>
        </header>

        <main className="sph-content">
          <div className="sph-page-header">
            <div>
              <h1 className="sph-title">
                {isEn ? "Sparepart Dashboard" : "Dashboard Sparepart"}
              </h1>
              <p className="sph-subtitle">
                {isEn
                  ? "Summary of receiving, ordering, and shipping activities"
                  : "Ringkasan penerimaan, pemesanan, dan pengiriman barang"}
              </p>
            </div>

            <div className="sph-controls">
              <button type="button" className="sph-btn sph-btn-outline">
                <Icon name="download" size={15} />
                <span>Export CSV</span>
              </button>
              <button type="button" className="sph-btn sph-btn-primary">
                <Icon name="plus" size={15} />
                <span>{isEn ? "New Order" : "Pesanan Baru"}</span>
              </button>
            </div>
          </div>

          <section className="sph-kpi-grid" aria-label="Key metrics">
            {dashboardData.kpis.map((kpi) => (
              <article key={kpi.id} className={`sph-kpi-card tone-${kpi.tone}`}>
                <div className="sph-kpi-top">
                  <span className="sph-kpi-label">{isEn ? kpi.labelEn : kpi.label}</span>
                  <div className={`sph-kpi-icon tone-${kpi.tone}`}>
                    <Icon name={KPI_ICON_MAP[kpi.id]} size={17} />
                  </div>
                </div>
                <div className={`sph-kpi-value tone-${kpi.tone}`}>{kpi.value}</div>
                <div className="sph-kpi-meta">
                  <span className={`sph-pill tone-${kpi.tone}`}>
                    {isEn && kpi.pillEn ? kpi.pillEn : kpi.pill}
                  </span>
                  <span style={kpi.tone === "rose" ? { color: "var(--sph-rose-text)", fontWeight: 600 } : undefined}>
                    {isEn ? kpi.metaEn : kpi.meta}
                  </span>
                </div>
              </article>
            ))}
          </section>

          <section className="sph-table-card" aria-label="Purchase orders">
            <div className="sph-toolbar">
              <div className="sph-tabs" role="tablist">
                {TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab}
                    className={`sph-tab${activeTab === tab ? " active" : ""}`}
                    onClick={() => setActiveTab(tab)}
                  >
                    <span>{tab}</span>
                    <span className="sph-tab-count">{dashboardData.tabCounts[tab]}</span>
                  </button>
                ))}
              </div>

              <div className="sph-search">
                <Icon name="search" size={15} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    isEn ? "Search code, supplier, sparepart..." : "Cari kode, supplier, sparepart..."
                  }
                />
              </div>
            </div>

            <div className="sph-table-wrap">
              <table className="sph-table">
                <thead>
                  <tr>
                    <th>NO</th>
                    <th>KODE PO</th>
                    <th>TANGGAL</th>
                    <th>SUPPLIER</th>
                    <th>SPAREPART</th>
                    <th className="text-right">QTY</th>
                    <th>STATUS</th>
                    <th className="text-right">AKSI</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ textAlign: "center", color: "var(--sph-text-muted)", padding: 32 }}>
                        {isEn ? "No data found." : "Data tidak ditemukan."}
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((row, idx) => (
                      <tr key={row.id}>
                        <td style={{ color: "var(--sph-text-muted)" }}>{idx + 1}</td>
                        <td style={{ fontWeight: 600 }}>{row.kode}</td>
                        <td style={{ color: "var(--sph-text-secondary)" }}>{row.tanggal}</td>
                        <td style={{ fontWeight: 500 }}>{row.supplier}</td>
                        <td style={{ color: "var(--sph-text-secondary)" }}>{row.sparepart}</td>
                        <td className="text-right" style={{ fontWeight: 500 }}>
                          {row.qty} {row.unit}
                        </td>
                        <td>
                          <span className={`sph-status ${row.status}`}>
                            <span className="sph-status-dot" />
                            {row.status}
                          </span>
                        </td>
                        <td className="text-right">
                          <button
                            type="button"
                            className="sph-detail-btn"
                            onClick={() => setSelectedOrder(row)}
                          >
                            Detail
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="sph-footer">
              <span>
                {isEn
                  ? `Showing 1–${filteredOrders.length} of ${dashboardData.tabCounts[activeTab]} orders`
                  : `Menampilkan 1–${filteredOrders.length} dari ${dashboardData.tabCounts[activeTab]} pesanan`}
              </span>
              <div className="sph-pagination">
                <button type="button" className="sph-page-btn" disabled>
                  Previous
                </button>
                <button type="button" className="sph-page-btn active">
                  1
                </button>
                <button type="button" className="sph-page-btn">
                  2
                </button>
                <button type="button" className="sph-page-btn">
                  3
                </button>
                <span style={{ padding: "0 4px" }}>...</span>
                <button type="button" className="sph-page-btn">
                  68
                </button>
                <button type="button" className="sph-page-btn">
                  Next
                </button>
              </div>
            </div>
          </section>
        </main>
      </div>

      <Modal show={Boolean(selectedOrder)} onHide={() => setSelectedOrder(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title style={{ fontSize: 16, fontWeight: 700 }}>
            {selectedOrder ? `Detail ${selectedOrder.kode}` : "Detail"}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedOrder && (
            <div className="d-flex flex-column gap-2" style={{ fontSize: 14 }}>
              <div><strong>Tanggal:</strong> {selectedOrder.tanggal}</div>
              <div><strong>Supplier:</strong> {selectedOrder.supplier}</div>
              <div><strong>Sparepart:</strong> {selectedOrder.sparepart}</div>
              <div><strong>Qty:</strong> {selectedOrder.qty} {selectedOrder.unit}</div>
              <div><strong>Status:</strong> {selectedOrder.status}</div>
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
}
