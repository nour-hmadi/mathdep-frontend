import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SignIn from "./SignIn";

jest.mock("axios", () => ({ post: jest.fn() }));

test("shows the demo admin login and fills it in", () => {
  render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><SignIn /></MemoryRouter>);
  expect(screen.getByText("For dashboard access, sign in as:")).toBeInTheDocument();
  expect(screen.getByText("admin@example.com")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Fill in the demo login" }));
  expect(screen.getByLabelText("Email")).toHaveValue("admin@example.com");
  expect(screen.getByLabelText("Password")).toHaveValue("admin123");
});
