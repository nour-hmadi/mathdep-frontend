import React, { useState } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import MathEditor from "./MathEditor";
import MathText from "../MathText/MathText";

function Harness({ start = "" }) {
  const [value, setValue] = useState(start);
  return <MathEditor label="Post" value={value} onChange={setValue} />;
}

test("MathText renders $…$ with KaTeX and keeps plain text escaped", () => {
  const { container } = render(<MathText text={"Area $\\pi r^2$ and <b>bold</b> $$\\sum_{i=1}^n i$$"} />);
  expect(container.querySelectorAll(".katex").length).toBe(2);
  expect(container.querySelector(".math-block")).not.toBeNull();
  expect(container.querySelector("b")).toBeNull();          // the <b> stayed text, not HTML
  expect(container.textContent).toContain("<b>bold</b>");
});

test("a toolbar button adds $…$ outside math, and the bare command inside math", () => {
  render(<Harness />);
  const box = screen.getByLabelText("Post");
  fireEvent.click(screen.getByRole("button", { name: "√" }));
  expect(box.value).toBe("$\\sqrt{x}$");
  fireEvent.change(box, { target: { value: "$x" } });
  box.setSelectionRange(2, 2);
  fireEvent.click(screen.getByRole("button", { name: "x²" }));
  expect(box.value).toBe("$x^{2}");
  expect(screen.getByLabelText("Preview")).toBeInTheDocument();
});
