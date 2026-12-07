import { render, screen, fireEvent, within, waitFor } from "@testing-library/react";
import DataTable from "./DataTable";
import News from "./News";
import api from "../api";

jest.mock("../api", () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() } }));

const names = () => screen.getAllByRole("row").slice(1).map((row) => within(row).getAllByRole("cell")[0].textContent);

test("table: search, filter and sort", () => {
  const rows = [{ _id: "1", name: "Rana", city: "Tyre" }, { _id: "2", name: "Ali", city: "Beirut" }, { _id: "3", name: "Maya", city: "Beirut" }];
  render(<DataTable rows={rows} columns={[{ key: "name", label: "Name" }, { key: "city", label: "City" }]}
    filters={[{ key: "city", label: "City", options: [["Beirut", "Beirut"]], match: (r, v) => r.city === v }]} />);
  fireEvent.click(screen.getByRole("button", { name: /Name/ }));
  expect(names()).toEqual(["Ali", "Maya", "Rana"]);
  fireEvent.change(screen.getByLabelText("City"), { target: { value: "Beirut" } });
  fireEvent.change(screen.getByLabelText("Search"), { target: { value: "may" } });
  expect(names()).toEqual(["Maya"]);
});

test("news: past-due rows are flagged first, Keep sends keepAfterDue", async () => {
  api.get.mockResolvedValue({ data: { data: [
    { _id: "a", title: "Seminar", type: "event", description: "x", startDate: "2026-12-16T00:00:00Z", visibleUntil: "2026-12-19T00:00:00Z", status: "visible" },
    { _id: "b", title: "Old event", type: "event", description: "y", startDate: "2026-09-05T00:00:00Z", visibleUntil: "2026-09-08T00:00:00Z", status: "past-due" },
  ] } });
  api.put.mockResolvedValue({ data: {} });
  render(<News />);
  await screen.findByText("Old event");
  expect(screen.getByText(/1 item is past the due date/)).toBeInTheDocument();
  const firstRow = screen.getAllByRole("row")[1];
  expect(firstRow).toHaveClass("data-table__row--alert");
  expect(within(firstRow).getByText("5 Sept 2026", { exact: false })).toBeInTheDocument();
  fireEvent.click(within(firstRow).getByRole("button", { name: "Keep" }));
  await waitFor(() => expect(api.put).toHaveBeenCalledWith("/api/announcements/b", { keepAfterDue: true }));
});

test("news: the due date follows the event date until typed by hand", async () => {
  api.get.mockResolvedValue({ data: { data: [] } });
  api.post.mockResolvedValue({ data: {} });
  render(<News />);
  fireEvent.click(await screen.findByRole("button", { name: "+ Add news" }));
  const dialog = screen.getByRole("dialog");
  fireEvent.change(within(dialog).getByLabelText("Type"), { target: { value: "event" } });
  fireEvent.change(within(dialog).getByLabelText("Title"), { target: { value: "Math fair" } });
  fireEvent.change(within(dialog).getByLabelText("Date of the event"), { target: { value: "2026-09-30" } });
  expect(within(dialog).getByLabelText(/Show until/)).toHaveValue("2026-10-03");
  fireEvent.change(within(dialog).getByLabelText(/Description/), { target: { value: "Come" } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Publish" }));
  await waitFor(() => expect(api.post).toHaveBeenCalledWith("/api/announcements",
    expect.objectContaining({ startDate: "2026-09-30", visibleUntil: "2026-10-03", autoHide: true, type: "event" })));
});
