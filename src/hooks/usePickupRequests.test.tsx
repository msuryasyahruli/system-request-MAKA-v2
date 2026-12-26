// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useDeletePickupRequest, pickupRequestKeys } from "./usePickupRequests";
import { pickupRequests } from "../services/pickupRequests";
import { queryClient } from "../services/queryClient";

afterEach(() => {
  cleanup();
  queryClient.clear();
  vi.restoreAllMocks();
});

describe("pickup request mutation", () => {
  it("invalidates shipment queries after a successful deletion", async () => {
    vi.spyOn(pickupRequests, "remove").mockResolvedValue({
      status: "success",
      message: "Deleted",
    });
    const invalidate = vi.spyOn(queryClient, "invalidateQueries");
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useDeletePickupRequest(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync("record-1");
    });
    await waitFor(() =>
      expect(invalidate).toHaveBeenCalledWith({
        queryKey: pickupRequestKeys.all,
      }),
    );
    expect(pickupRequests.remove).toHaveBeenCalledWith("record-1");
  });
});
