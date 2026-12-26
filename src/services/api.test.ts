import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type AxiosResponse,
} from "axios";
import api, { normalizeApiError } from "./api";
import { pickupRequests } from "./pickupRequests";
import { queryClient } from "./queryClient";

const originalAdapter = api.defaults.adapter;
afterEach(() => {
  api.defaults.adapter = originalAdapter;
  queryClient.clear();
  vi.restoreAllMocks();
});

function respond(data: unknown, status = 200): AxiosAdapter {
  return async (config) =>
    ({
      data,
      status,
      statusText: "OK",
      headers: new AxiosHeaders(),
      config,
    }) satisfies AxiosResponse;
}

describe("API client", () => {
  it("keeps the shipment list contract and query parameters", async () => {
    const adapter = vi.fn(
      respond({
        status: "success",
        message: "OK",
        data: [],
        pagination: { currentPage: 2, limit: 10, totalPage: 2, totalData: 12 },
      }),
    );
    api.defaults.adapter = adapter;
    const result = await pickupRequests.list({ page: 2, search: "part" });
    expect(result.pagination.currentPage).toBe(2);
    expect(adapter.mock.calls[0][0].params).toEqual({
      page: 2,
      search: "part",
    });
    expect(adapter.mock.calls[0][0].url).toBe("/pickup-request");
  });

  it("uses the existing JSON status update contract", async () => {
    const adapter = vi.fn(respond({ status: "success", message: "Updated" }));
    api.defaults.adapter = adapter;
    await pickupRequests.updateStatus("record 1", "Finished");
    expect(adapter.mock.calls[0][0].url).toBe("/pickup-request/record%201");
    expect(JSON.parse(adapter.mock.calls[0][0].data as string)).toEqual({
      shipment_status: "Finished",
    });
  });

  it("rejects application errors and untrusted absolute URLs", async () => {
    api.defaults.adapter = respond({ status: "error", message: "Cannot save" });
    await expect(pickupRequests.updateStatus("1", "Waiting")).rejects.toThrow(
      "Cannot save",
    );
    await expect(api.get("https://example.com/secret")).rejects.toThrow(
      "Absolute API URLs are not allowed",
    );
  });

  it("passes abort signals to the adapter", async () => {
    const controller = new AbortController();
    const adapter = vi.fn(
      respond({
        status: "success",
        message: "OK",
        data: [],
        pagination: { currentPage: 1, limit: 10, totalPage: 0, totalData: 0 },
      }),
    );
    api.defaults.adapter = adapter;
    await pickupRequests.list({ page: 1, search: "" }, controller.signal);
    expect(adapter.mock.calls[0][0].signal).toBe(controller.signal);
  });

  it("normalizes an aborted request", async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(
      pickupRequests.list({ page: 1, search: "" }, controller.signal),
    ).rejects.toMatchObject({ canceled: true });
  });
});

describe("error and retry policy", () => {
  it("normalizes HTTP validation errors and request IDs", () => {
    const error = new AxiosError(
      "bad",
      "ERR_BAD_REQUEST",
      undefined,
      undefined,
      {
        data: {
          message: "Invalid quantity",
          fieldErrors: { quantity: ["Required"] },
        },
        status: 422,
        statusText: "Unprocessable",
        headers: new AxiosHeaders({ "x-request-id": "req-1" }),
        config: { headers: new AxiosHeaders() },
      },
    );
    expect(normalizeApiError(error)).toMatchObject({
      statusCode: 422,
      message: "Invalid quantity",
      fieldErrors: { quantity: ["Required"] },
      requestId: "req-1",
    });
  });

  it("distinguishes network, timeout, and cancellation", () => {
    expect(
      normalizeApiError(new AxiosError("failed", "ERR_NETWORK")).message,
    ).toContain("Network error");
    expect(
      normalizeApiError(new AxiosError("timeout", "ECONNABORTED")).message,
    ).toContain("timed out");
    expect(
      normalizeApiError(new AxiosError("canceled", "ERR_CANCELED")).canceled,
    ).toBe(true);
  });

  it("retries transient reads at most twice and never retries mutations", () => {
    const options = queryClient.getDefaultOptions();
    const retry = options.queries?.retry;
    expect(typeof retry).toBe("function");
    if (typeof retry !== "function") return;
    expect(
      retry(0, Object.assign(new Error("busy"), { statusCode: 503 })),
    ).toBe(true);
    expect(
      retry(2, Object.assign(new Error("busy"), { statusCode: 503 })),
    ).toBe(false);
    expect(
      retry(0, Object.assign(new Error("invalid"), { statusCode: 400 })),
    ).toBe(false);
    expect(options.mutations?.retry).toBe(false);
  });
});
