import api from "./api";
import type {
  ApiMessage,
  PickupRequest,
  RequestDetailResponse,
  RequestFormValues,
  RequestListResponse,
  ShipmentStatus,
} from "../types/shipment";

function successful<T extends ApiMessage>(result: T): T {
  if (result.status !== "success")
    throw Object.assign(new Error(result.message || "Request failed"), {
      code: "APPLICATION_ERROR",
    });
  return result;
}

export const pickupRequests = {
  async list(params: { page: number; search: string }, signal?: AbortSignal) {
    const { data } = await api.get<RequestListResponse>("/pickup-request", {
      params,
      signal,
    });
    return successful(data);
  },
  async detail(id: string, signal?: AbortSignal): Promise<PickupRequest> {
    const { data } = await api.get<RequestDetailResponse>(
      `/pickup-request/${encodeURIComponent(id)}`,
      { signal },
    );
    const item = successful(data).data[0];
    if (!item) throw new Error("The requested item was not found.");
    return item;
  },
  async create(values: RequestFormValues) {
    const data = new FormData();
    const fields = [
      "po_number",
      "part_name",
      "quantity",
      "weight",
      "total_cbm",
      "pickup_address",
      "destination_address",
      "pickup_date",
      "supplier_name",
      "requester_name",
      "shipping_options",
    ] as const;
    fields.forEach((field) => data.append(field, values[field]));
    data.append(
      "dimensi_part",
      `${values.length}x${values.width}x${values.height}`,
    );
    const document = values.import_documents?.[0];
    if (!document) throw new Error("Please upload import documents.");
    data.append("import_documents", document);
    const response = await api.post<ApiMessage>("/pickup-request", data);
    return successful(response.data);
  },
  async updateStatus(id: string, shipment_status: ShipmentStatus) {
    const { data } = await api.put<ApiMessage>(
      `/pickup-request/${encodeURIComponent(id)}`,
      { shipment_status },
    );
    return successful(data);
  },
  async remove(id: string) {
    const { data } = await api.delete<ApiMessage>(
      `/pickup-request/${encodeURIComponent(id)}`,
    );
    return data;
  },
};
