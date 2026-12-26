// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DataTable } from "./DataTable";
import { Dropdown } from "./Dropdown";
import { Pagination } from "./Pagination";
import { Button } from "./Button";
afterEach(cleanup);
it("sorts rows through the table interface", () => {
  render(
    <DataTable
      rows={[
        { id: 1, name: "Zinc" },
        { id: 2, name: "Aluminium" },
      ]}
      rowKey={(r) => r.id}
      columns={[
        {
          id: "name",
          header: "Name",
          render: (r) => r.name,
          sortValue: (r) => r.name,
        },
      ]}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: /Name/ }));
  expect(screen.getAllByRole("row")[1].textContent).toContain("Aluminium");
});
it("supports dropdown keyboard navigation and escape focus restoration", () => {
  render(
    <Dropdown
      items={[
        { label: "Detail", onClick: vi.fn() },
        { label: "Delete", onClick: vi.fn() },
      ]}
    />,
  );
  const trigger = screen.getByRole("button", { name: /Menu/ });
  fireEvent.click(trigger);
  expect(document.activeElement?.textContent).toBe("Detail");
  fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowDown" });
  expect(document.activeElement?.textContent).toBe("Delete");
  fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
  expect(document.activeElement).toBe(trigger);
  expect(screen.queryByRole("menu")).toBeNull();
});
it("bounds pagination and displays empty record counts", () => {
  render(
    <Pagination
      page={1}
      totalPages={0}
      totalRecords={0}
      pageSize={10}
      onChange={vi.fn()}
    />,
  );
  expect(screen.getByText("Showing 0 to 0 of 0 entries")).toBeTruthy();
  expect(
    (screen.getByRole("button", { name: "Next" }) as HTMLButtonElement)
      .disabled,
  ).toBe(true);
});
it("blocks pending button actions", () => {
  const click = vi.fn();
  render(
    <Button loading onClick={click}>
      Save
    </Button>,
  );
  fireEvent.click(screen.getByRole("button"));
  expect(click).not.toHaveBeenCalled();
});
