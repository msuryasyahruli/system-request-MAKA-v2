export type ShipmentStatus = 'Waiting' | 'On process' | 'On delivery' | 'Has arrived' | 'Finished';
export type ShippingOption = 'Air' | 'Ocean';

export interface PickupRequest {
  id: string;
  po_number: string;
  part_name: string;
  quantity: number;
  dimensi_part: string;
  weight: number;
  total_cbm: number;
  pickup_address: string;
  destination_address: string;
  supplier_name: string;
  requester_name: string;
  import_documents: string;
  shipping_options: ShippingOption;
  shipment_status: ShipmentStatus;
  pickup_date: string;
  request_date: string;
}

// Native form inputs supply numeric fields as strings before FormData encoding.
export interface RequestFormValues {
  po_number: string;
  part_name: string;
  quantity: string;
  length: string;
  width: string;
  height: string;
  weight: string;
  total_cbm: string;
  pickup_address: string;
  destination_address: string;
  pickup_date: string;
  supplier_name: string;
  requester_name: string;
  shipping_options: ShippingOption;
  import_documents: FileList;
}

export interface Pagination {
  currentPage: number;
  limit: number;
  totalPage: number;
  totalData: number;
}

export interface ApiMessage {
  status: string;
  message: string;
}

export interface RequestListResponse extends ApiMessage {
  data: PickupRequest[];
  pagination: Pagination;
}

export interface RequestDetailResponse extends ApiMessage {
  data: PickupRequest[];
}
