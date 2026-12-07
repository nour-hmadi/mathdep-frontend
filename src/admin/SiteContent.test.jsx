import { render, screen, fireEvent, within, waitFor } from "@testing-library/react";
import { Courses, SiteText } from "./SiteContent";
import api from "../api";

jest.mock("../api", () => ({ __esModule: true, default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), delete: jest.fn() } }));

test("courses: filter by year, add a course with the generated form", async () => {
  api.get.mockResolvedValue({ data: { data: [
    { _id: "1", year: 1, semester: 1, code: "MATH 101", name: "Analysis I", credits: 6, order: 1, pdf: {} },
    { _id: "2", year: 2, semester: 3, code: "MATH 201", name: "Analysis III", credits: 6, order: 1, pdf: { url: "u" } },
  ] } });
  api.post.mockResolvedValue({ data: {} });
  render(<Courses />);
  await screen.findByText("Analysis I");
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2" } });
  expect(screen.queryByText("Analysis I")).toBeNull();
  expect(screen.getByText("Open")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "+ Add course" }));
  const dialog = screen.getByRole("dialog");
  fireEvent.change(within(dialog).getByLabelText("Year"), { target: { value: "3" } });
  fireEvent.change(within(dialog).getByLabelText("Semester (1 to 6)"), { target: { value: "5" } });
  fireEvent.change(within(dialog).getByLabelText("Code"), { target: { value: "MATH 305" } });
  fireEvent.change(within(dialog).getByLabelText("Course name"), { target: { value: "Cryptography" } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));
  await waitFor(() => expect(api.post).toHaveBeenCalled());
  const [url, data] = api.post.mock.calls[0];
  expect(url).toBe("/api/content/course");
  expect(data.get("code")).toBe("MATH 305");
  expect(data.get("semester")).toBe("5");
});

test("site text: lists are edited one per line and saved together", async () => {
  api.get.mockResolvedValue({ data: { data: { phone: "+961", examRules: ["Bring your card", "No phones"] } } });
  api.put.mockResolvedValue({ data: {} });
  render(<SiteText />);
  const rules = await screen.findByLabelText(/Exam rules/);
  expect(rules.value).toBe("Bring your card\nNo phones");
  fireEvent.click(screen.getByRole("button", { name: "Save all" }));
  await waitFor(() => expect(api.put).toHaveBeenCalledWith("/api/content/settings", expect.objectContaining({ phone: "+961", examRules: "Bring your card\nNo phones" })));
});
