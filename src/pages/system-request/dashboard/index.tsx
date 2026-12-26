import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  usePickupRequests,
  usePickupRequestDetail,
  useDeletePickupRequest,
} from "../../../hooks/usePickupRequests";
import { Button } from "../../../components/ui/Button";
import { DataTable } from "../../../components/ui/DataTable";
import {
  SearchBar,
  PageHeader,
  PillTabs,
} from "../../../components/ui/Controls";
import { Dropdown } from "../../../components/ui/Dropdown";
import { Pagination } from "../../../components/ui/Pagination";
import { Modal } from "../../../components/ui/Modal";
import ModalDetail from "../../../components/Modals/ModalDetail";
import ModalUpdate from "../../../components/Modals/ModalUpdate";
import { toast } from "../../../components/Toast";
import { columns } from "./columns";

export default function Dashboard() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("All");
  const [selection, setSelection] = useState<{
    id: string;
    action: string;
  } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(input);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [input]);

  const list = usePickupRequests(page, search);
  const detail = usePickupRequestDetail(
    selection?.id ?? null,
    selection?.action === "Detail" || selection?.action === "Update",
  );
  const remove = useDeletePickupRequest();
  const rows = list.data?.data ?? [];
  const paging = list.data?.pagination;
  const close = () => setSelection(null);
  const exportData = async () => {
    try {
      const [files, xlsx] = await Promise.all([
        import("file-saver"),
        import("xlsx"),
      ]);
      const book = xlsx.utils.book_new();
      xlsx.utils.book_append_sheet(
        book,
        xlsx.utils.json_to_sheet(rows),
        "data",
      );
      files.saveAs(
        new Blob([xlsx.write(book, { bookType: "xlsx", type: "array" })]),
        "request-report.xlsx",
      );
    } catch {
      toast({ title: "Error", message: "Export failed. Please try again." });
    }
  };
  const deleteRow = async () => {
    if (!selection || remove.isPending) return;
    try {
      const result = await remove.mutateAsync(selection.id);
      close();
      if (rows.length === 1 && page > 1) setPage(page - 1);
      toast({ title: "Success", message: result.message });
    } catch (error) {
      toast({ title: "Error", message: (error as Error).message });
    }
  };

  return (
    <>
      <PageHeader
        title="Dashboard Pickup Requests"
        description="Track pickup requests, shipment progress, and supporting documents."
        actions={
          <>
            <Button variant="outline" onClick={() => void exportData()}>
              Export to Excel
            </Button>
            <Button onClick={() => navigate("/request/pickup-part-import")}>
              New request
            </Button>
          </>
        }
      />
      <section className="sph-kpi-grid" aria-label="Request summary">
        {[
          ["Matching requests", paging?.totalData ?? "�"],
          ["Current page", page],
          [
            "On delivery on this page",
            rows.filter((r) => r.shipment_status === "On delivery").length,
          ],
          [
            "Finished on this page",
            rows.filter((r) => r.shipment_status === "Finished").length,
          ],
        ].map(([label, value]) => (
          <article className="sph-kpi-card" key={label}>
            <span className="sph-kpi-label">{label}</span>
            <strong className="sph-kpi-value">{value}</strong>
          </article>
        ))}
      </section>
      <section className="sph-table-card">
        <div className="sph-toolbar">
          <PillTabs
            value={tab}
            onChange={setTab}
            items={[
              "All",
              "Waiting",
              "On process",
              "On delivery",
              "Has arrived",
              "Finished",
            ].map((id) => ({ id, label: id }))}
          />
          <SearchBar
            value={input}
            onChange={setInput}
            loading={list.isFetching}
          />
        </div>
        {tab !== "All" && (
          <p className="ui-note">
            Status filter and column sorting apply to the current page.
          </p>
        )}
        <DataTable
          rows={
            tab === "All" ? rows : rows.filter((r) => r.shipment_status === tab)
          }
          columns={columns}
          rowKey={(r) => r.id}
          loading={list.isPending}
          error={list.error}
          onRetry={() => void list.refetch()}
          actions={(row) => (
            <Dropdown
              items={["Detail", "Update", "Delete"].map((action) => ({
                label: action,
                danger: action === "Delete",
                onClick: () => setSelection({ id: row.id, action }),
              }))}
            />
          )}
          footer={
            <Pagination
              page={page}
              totalPages={paging?.totalPage ?? 0}
              totalRecords={paging?.totalData ?? 0}
              pageSize={paging?.limit ?? 10}
              onChange={setPage}
            />
          }
        />
      </section>
      <ModalDetail
        onShow={selection?.action === "Detail"}
        setShow={close}
        data={detail.data}
        loading={detail.isFetching}
        error={detail.error}
        onRetry={() => void detail.refetch()}
      />
      <ModalUpdate
        onShow={selection?.action === "Update"}
        setShow={close}
        id={selection?.id ?? null}
        dataDetail={detail.data}
        loading={detail.isFetching}
        error={detail.error}
        onRetry={() => void detail.refetch()}
      />
      <Modal
        open={selection?.action === "Delete"}
        onClose={close}
        title="Delete request"
        variant="confirmation"
        busy={remove.isPending}
        footer={
          <>
            <Button
              variant="outline"
              disabled={remove.isPending}
              onClick={close}
            >
              Close
            </Button>
            <Button
              variant="danger"
              loading={remove.isPending}
              onClick={() => void deleteRow()}
            >
              Confirm
            </Button>
          </>
        }
      >
        Delete this pickup request?
      </Modal>
    </>
  );
}
