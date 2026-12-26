import { useMutation, useQuery } from "@tanstack/react-query";
import { pickupRequests } from "../services/pickupRequests";
import { queryClient } from "../services/queryClient";
import type { RequestFormValues, ShipmentStatus } from "../types/shipment";

export const pickupRequestKeys = {
  all: ["pickup-requests"] as const,
  list: (page: number, search: string) =>
    ["pickup-requests", "list", page, search] as const,
  detail: (id: string) => ["pickup-requests", "detail", id] as const,
};

export function usePickupRequests(page: number, search: string) {
  return useQuery({
    queryKey: pickupRequestKeys.list(page, search),
    queryFn: ({ signal }) => pickupRequests.list({ page, search }, signal),
  });
}

export function usePickupRequestDetail(id: string | null, enabled: boolean) {
  return useQuery({
    queryKey: pickupRequestKeys.detail(id ?? ""),
    queryFn: ({ signal }) => pickupRequests.detail(id!, signal),
    enabled: enabled && !!id,
  });
}

function invalidateRequests() {
  return queryClient.invalidateQueries({ queryKey: pickupRequestKeys.all });
}

export function useCreatePickupRequest() {
  return useMutation({
    mutationFn: (values: RequestFormValues) => pickupRequests.create(values),
    onSuccess: invalidateRequests,
  });
}

export function useUpdatePickupRequest() {
  return useMutation({
    mutationFn: ({
      id,
      shipment_status,
    }: {
      id: string;
      shipment_status: ShipmentStatus;
    }) => pickupRequests.updateStatus(id, shipment_status),
    onSuccess: invalidateRequests,
  });
}

export function useDeletePickupRequest() {
  return useMutation({
    mutationFn: (id: string) => pickupRequests.remove(id),
    onSuccess: invalidateRequests,
  });
}
