import { fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

test("renders the hero and the first assessment section", () => {
  render(<App />);
  expect(
    screen.getByRole("heading", { level: 1, name: /check your diabetes risk/i })
  ).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "About you" })).toBeInTheDocument();
});

test("blocks moving on until the section is answered", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /next/i }));
  expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
  expect(screen.getByRole("heading", { name: "About you" })).toBeInTheDocument();
});

test("sample profile jumps to the last section", () => {
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: /try a sample profile/i }));
  expect(screen.getByRole("heading", { name: "Wellbeing and access" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /see my result/i })).toBeInTheDocument();
});
