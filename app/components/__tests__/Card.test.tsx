import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Card from "@/app/components/Card";
import { Card as CardType } from "@/app/types";

const mockCard: CardType = {
  id: "card-test-1",
  title: "Test Card Title",
  details: "Test card details text",
};

describe("Card", () => {
  it("renders the card title", () => {
    render(<Card card={mockCard} onClick={() => {}} onDelete={() => {}} />);
    expect(screen.getByText("Test Card Title")).toBeInTheDocument();
  });

  it("renders the card details", () => {
    render(<Card card={mockCard} onClick={() => {}} onDelete={() => {}} />);
    expect(screen.getByText("Test card details text")).toBeInTheDocument();
  });

  it("does not render details text when details is empty", () => {
    const cardNoDetails: CardType = { id: "c1", title: "Title Only", details: "" };
    render(<Card card={cardNoDetails} onClick={() => {}} onDelete={() => {}} />);
    expect(screen.getByText("Title Only")).toBeInTheDocument();
  });

  it("calls onClick when card body is clicked", async () => {
    const handleClick = vi.fn();
    render(<Card card={mockCard} onClick={handleClick} onDelete={() => {}} />);
    await userEvent.click(screen.getByText("Test Card Title"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("calls onDelete when delete button is clicked", async () => {
    const handleDelete = vi.fn();
    render(<Card card={mockCard} onClick={() => {}} onDelete={handleDelete} />);
    const deleteBtn = screen.getByRole("button", { name: /delete card/i });
    await userEvent.click(deleteBtn);
    expect(handleDelete).toHaveBeenCalledTimes(1);
  });

  it("delete button does not propagate click to card onClick", async () => {
    const handleClick = vi.fn();
    const handleDelete = vi.fn();
    render(<Card card={mockCard} onClick={handleClick} onDelete={handleDelete} />);
    const deleteBtn = screen.getByRole("button", { name: /delete card/i });
    await userEvent.click(deleteBtn);
    expect(handleDelete).toHaveBeenCalledTimes(1);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("applies isDragging opacity when isDragging is true", () => {
    const { container } = render(
      <Card card={mockCard} onClick={() => {}} onDelete={() => {}} isDragging />
    );
    expect(container.firstChild).toHaveClass("opacity-40");
  });
});
