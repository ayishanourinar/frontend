import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Column from "@/app/components/Column";
import { Column as ColumnType } from "@/app/types";

const mockColumn: ColumnType = {
  id: "col-test-1",
  name: "Test Column",
  cards: [
    { id: "c1", title: "Card One", details: "Details one" },
    { id: "c2", title: "Card Two", details: "Details two" },
  ],
};

const emptyColumn: ColumnType = {
  id: "col-test-2",
  name: "Empty Column",
  cards: [],
};

describe("Column", () => {
  it("renders the column name", () => {
    render(
      <Column column={mockColumn} onRename={() => {}} onAddCard={() => {}}>
        <div />
      </Column>
    );
    expect(screen.getByText("Test Column")).toBeInTheDocument();
  });

  it("renders the correct card count badge", () => {
    render(
      <Column column={mockColumn} onRename={() => {}} onAddCard={() => {}}>
        <div />
      </Column>
    );
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  it("renders zero count for empty column", () => {
    render(
      <Column column={emptyColumn} onRename={() => {}} onAddCard={() => {}}>
        <div />
      </Column>
    );
    expect(screen.getByText("0")).toBeInTheDocument();
  });

  it("shows rename input when column name is clicked", async () => {
    render(
      <Column column={mockColumn} onRename={() => {}} onAddCard={() => {}}>
        <div />
      </Column>
    );
    await userEvent.click(screen.getByText("Test Column"));
    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it("calls onRename with new name when input blurs", async () => {
    const handleRename = vi.fn();
    render(
      <Column column={mockColumn} onRename={handleRename} onAddCard={() => {}}>
        <div />
      </Column>
    );
    await userEvent.click(screen.getByText("Test Column"));
    const input = screen.getByRole("textbox");
    await userEvent.clear(input);
    await userEvent.type(input, "New Name");
    fireEvent.blur(input);
    expect(handleRename).toHaveBeenCalledWith("col-test-1", "New Name");
  });

  it("calls onRename when Enter is pressed in rename input", async () => {
    const handleRename = vi.fn();
    render(
      <Column column={mockColumn} onRename={handleRename} onAddCard={() => {}}>
        <div />
      </Column>
    );
    await userEvent.click(screen.getByText("Test Column"));
    const input = screen.getByRole("textbox");
    await userEvent.clear(input);
    await userEvent.type(input, "Renamed{Enter}");
    expect(handleRename).toHaveBeenCalledWith("col-test-1", "Renamed");
  });

  it("calls onAddCard when Add Card button is clicked", async () => {
    const handleAddCard = vi.fn();
    render(
      <Column column={mockColumn} onRename={() => {}} onAddCard={handleAddCard}>
        <div />
      </Column>
    );
    await userEvent.click(screen.getByRole("button", { name: /add card/i }));
    expect(handleAddCard).toHaveBeenCalledWith("col-test-1");
  });

  it("renders children inside the cards area", () => {
    render(
      <Column column={mockColumn} onRename={() => {}} onAddCard={() => {}}>
        <div data-testid="child-card">Child Card</div>
      </Column>
    );
    expect(screen.getByTestId("child-card")).toBeInTheDocument();
  });
});
