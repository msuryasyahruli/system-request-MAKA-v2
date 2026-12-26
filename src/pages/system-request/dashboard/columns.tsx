import type { PickupRequest } from "../../../types/shipment";
import type { Column } from "../../../components/ui/DataTable";

export const columns: Column<PickupRequest>[] = [
  ["po_number", "PO Number"],
  ["part_name", "Part Name"],
  ["quantity", "Quantity"],
  ["total_cbm", "Total CBM"],
  ["pickup_address", "Pickup Address"],
  ["destination_address", "Destination Address"],
  ["supplier_name", "Supplier Name"],
  ["requester_name", "Requester Name"],
  ["shipping_options", "Shipping Options"],
  ["pickup_date", "Pickup Date"],
  ["import_documents", "Document Import"],
  ["shipment_status", "Status"],
].map(([key, header]) => ({
  id: key,
  header,
  render: (row) => (
    <span title={String(row[key as keyof PickupRequest])}>
      {String(row[key as keyof PickupRequest] ?? "�")}
    </span>
  ),
  sortValue: (row) => row[key as keyof PickupRequest],
}));
