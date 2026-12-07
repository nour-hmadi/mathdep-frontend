import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import api from "../api";
import Profile from "./Profile";

jest.mock("../api", () => ({ get: jest.fn(), put: jest.fn() }));
jest.mock("../components/MathText/MathText", () => ({ text }) => <span>{text}</span>);

const show = (id) => render(
  <MemoryRouter initialEntries={[`/people/${id}`]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <Routes><Route path="/people/:id" element={<Profile />} /></Routes>
  </MemoryRouter>
);

const STUDENT = { _id: "s1", name: "Lea Haddad", role: "Student", image: "", about: "", title: "", website: "",
                  joined: "2026-11-01", canSeeActivity: false, canEdit: false };
const TEACHER = { _id: "t1", name: "Rana Khalil", role: "Teacher", image: "", about: "I teach algebra.", title: "Professor of Algebra",
                  website: "https://example.edu/rana", joined: "2026-10-01", canSeeActivity: true, canEdit: false };

afterEach(() => jest.resetAllMocks());

test("a visitor can't see a student's activity", async () => {
  api.get.mockResolvedValueOnce({ data: STUDENT });
  show("s1");
  fireEvent.click(await screen.findByRole("tab", { name: "Activities" }));
  expect(screen.getByText("Only teachers can see a student's activity.")).toBeInTheDocument();
  expect(api.get).toHaveBeenCalledTimes(1);   // the activity was never requested
});

test("a teacher's profile: website opens safely in a new tab; posts and replies in two sections", async () => {
  api.get.mockResolvedValueOnce({ data: TEACHER }).mockResolvedValueOnce({ data: {
    posts: [{ _id: "p1", title: "Groups", description: "What is a group?", status: true, createdAt: "2026-11-02" }],
    comments: [{ _id: "c1", description: "Good question", post: { _id: "p9", title: "Limits" }, createdAt: "2026-11-03" }],
  } });
  show("t1");
  const link = await screen.findByRole("link", { name: /Visit Rana's website/ });
  expect(link).toHaveAttribute("href", "https://example.edu/rana");
  expect(link).toHaveAttribute("rel", "noopener noreferrer");
  fireEvent.click(screen.getByRole("tab", { name: "Activities" }));
  expect(await screen.findByRole("heading", { name: /Posts/ })).toHaveTextContent("Posts 1");
  expect(screen.getByRole("heading", { name: /Replies/ })).toHaveTextContent("Replies 1");
  expect(screen.getByRole("link", { name: "Limits" })).toHaveAttribute("href", "/mathcommunity#post-p9");
});

test("your own profile can be edited", async () => {
  api.get.mockResolvedValue({ data: { ...TEACHER, canEdit: true } });
  api.put.mockResolvedValueOnce({ data: { message: "Your profile was saved" } });
  show("t1");
  fireEvent.click(await screen.findByRole("button", { name: "Edit my profile" }));
  fireEvent.change(screen.getByLabelText(/About you as a teacher/), { target: { value: "New text" } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(screen.getByText("Your profile was saved.")).toBeInTheDocument());
  const sent = api.put.mock.calls[0][1];
  expect(sent.get("about")).toBe("New text");
  expect(sent.get("website")).toBe("https://example.edu/rana");
});
