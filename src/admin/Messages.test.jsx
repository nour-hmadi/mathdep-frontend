import { render, screen, fireEvent, within, waitFor } from "@testing-library/react";
import Messages from "./Messages";
import ContactForm from "../components/ContactForm/ContactForm";
import api from "../api";
import axios from "axios";

jest.mock("../api", () => ({ __esModule: true, default: { get: jest.fn(), put: jest.fn(), delete: jest.fn() } }));
jest.mock("axios", () => ({ post: jest.fn() }));

test("new messages come first, and reading one marks it as read", async () => {
  api.get.mockResolvedValue({ data: { data: [
    { _id: "1", name: "Old", email: "o@x.com", message: "hi", read: true, createdAt: "2026-11-01" },
    { _id: "2", name: "Rami", email: "r@x.com", message: "When are the exams?", read: false, createdAt: "2026-11-17" },
  ] } });
  api.put.mockResolvedValue({ data: {} });
  render(<Messages />);
  await screen.findByText("Rami");
  expect(screen.getByText(/1 new message/)).toBeInTheDocument();
  const first = screen.getAllByRole("row")[1];
  expect(within(first).getByText("Rami")).toBeInTheDocument();
  fireEvent.click(within(first).getByRole("button", { name: "Read" }));
  expect(within(screen.getByRole("dialog")).getByText("When are the exams?")).toBeInTheDocument();
  await waitFor(() => expect(api.put).toHaveBeenCalledWith("/api/messages/2", { read: true }));
});

test("the contact form sends to the backend, with the trap field empty", async () => {
  axios.post.mockResolvedValue({ data: {} });
  render(<ContactForm />);
  fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Rami" } });
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: "r@x.com" } });
  fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Hello" } });
  fireEvent.click(screen.getByRole("button", { name: "Send message" }));
  await waitFor(() => expect(axios.post).toHaveBeenCalledWith(expect.stringContaining("/api/messages"),
    { name: "Rami", email: "r@x.com", message: "Hello", website: "" }));
  expect(await screen.findByText(/your message was sent/)).toBeInTheDocument();
});
