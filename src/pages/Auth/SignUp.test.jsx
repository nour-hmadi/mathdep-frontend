import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import SignUp from "./SignUp";

jest.mock("axios", () => ({ post: jest.fn() }));

const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

test("sign-up checks the passwords, then shows the backend's message", async () => {
  axios.post.mockRejectedValue({ response: { data: { message: "An account with this email or file number already exists" } } });
  render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><SignUp /></MemoryRouter>);
  fill("First name", "Rami"); fill("Last name", "Haddad"); fill("Email", "r@x.com");
  fill("File number", "12345"); fill("Phone", "+961 70 000 000");
  fill(/^Password/, "longpassword"); fill("Repeat the password", "different1");
  fireEvent.click(screen.getByRole("button", { name: "Create my account" }));
  expect(screen.getByRole("alert")).toHaveTextContent("The two passwords are different.");
  expect(axios.post).not.toHaveBeenCalled();
  fill("Repeat the password", "longpassword");
  fireEvent.click(screen.getByRole("button", { name: "Create my account" }));
  await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("already exists"));
  const sent = axios.post.mock.calls[0][1];
  expect(sent.get("confirm")).toBeNull();
  expect(sent.get("isTeacher")).toBeNull();
});
