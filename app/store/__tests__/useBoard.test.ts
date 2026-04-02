import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useBoard } from "@/app/store/useBoard";
import { SEED_BOARD } from "@/app/data/seed";

describe("useBoard", () => {
  it("initialises with 5 columns from seed", () => {
    const { result } = renderHook(() => useBoard());
    expect(result.current.columns).toHaveLength(5);
  });

  it("initialises with correct column names", () => {
    const { result } = renderHook(() => useBoard());
    const names = result.current.columns.map((c) => c.name);
    expect(names).toEqual(["Backlog", "To Do", "In Progress", "Review", "Done"]);
  });

  it("initialises with correct card counts from seed", () => {
    const { result } = renderHook(() => useBoard());
    const counts = result.current.columns.map((c) => c.cards.length);
    const seedCounts = SEED_BOARD.columns.map((c) => c.cards.length);
    expect(counts).toEqual(seedCounts);
  });

  it("does not mutate seed data on init", () => {
    renderHook(() => useBoard());
    expect(SEED_BOARD.columns[0].name).toBe("Backlog");
    expect(SEED_BOARD.columns[0].cards.length).toBeGreaterThan(0);
  });

  it("renameColumn updates only the target column name", () => {
    const { result } = renderHook(() => useBoard());
    act(() => {
      result.current.renameColumn("col-1", "Ideas");
    });
    expect(result.current.columns[0].name).toBe("Ideas");
    expect(result.current.columns[1].name).toBe("To Do");
    expect(result.current.columns[2].name).toBe("In Progress");
  });

  it("renameColumn does not affect card counts", () => {
    const { result } = renderHook(() => useBoard());
    const beforeCount = result.current.columns[0].cards.length;
    act(() => {
      result.current.renameColumn("col-1", "New Name");
    });
    expect(result.current.columns[0].cards.length).toBe(beforeCount);
  });

  it("addCard appends to the correct column", () => {
    const { result } = renderHook(() => useBoard());
    const beforeCount = result.current.columns[0].cards.length;
    act(() => {
      result.current.addCard("col-1", "New Task", "Some details");
    });
    expect(result.current.columns[0].cards.length).toBe(beforeCount + 1);
  });

  it("addCard puts the new card at the end of the column", () => {
    const { result } = renderHook(() => useBoard());
    act(() => {
      result.current.addCard("col-1", "Last Card", "Details here");
    });
    const cards = result.current.columns[0].cards;
    expect(cards[cards.length - 1].title).toBe("Last Card");
    expect(cards[cards.length - 1].details).toBe("Details here");
  });

  it("addCard does not affect other columns", () => {
    const { result } = renderHook(() => useBoard());
    const beforeCount = result.current.columns[1].cards.length;
    act(() => {
      result.current.addCard("col-1", "New Task", "");
    });
    expect(result.current.columns[1].cards.length).toBe(beforeCount);
  });

  it("deleteCard removes only the target card", () => {
    const { result } = renderHook(() => useBoard());
    const firstCard = result.current.columns[0].cards[0];
    const beforeCount = result.current.columns[0].cards.length;
    act(() => {
      result.current.deleteCard("col-1", firstCard.id);
    });
    expect(result.current.columns[0].cards.length).toBe(beforeCount - 1);
    expect(result.current.columns[0].cards.find((c) => c.id === firstCard.id)).toBeUndefined();
  });

  it("deleteCard does not affect other columns", () => {
    const { result } = renderHook(() => useBoard());
    const beforeCount = result.current.columns[1].cards.length;
    const firstCard = result.current.columns[0].cards[0];
    act(() => {
      result.current.deleteCard("col-1", firstCard.id);
    });
    expect(result.current.columns[1].cards.length).toBe(beforeCount);
  });

  it("moveCard within same column reorders correctly", () => {
    const { result } = renderHook(() => useBoard());
    const cards = result.current.columns[0].cards;
    const firstId = cards[0].id;
    const secondId = cards[1].id;
    act(() => {
      result.current.moveCard("col-1", "col-1", firstId, 1);
    });
    expect(result.current.columns[0].cards[0].id).toBe(secondId);
    expect(result.current.columns[0].cards[1].id).toBe(firstId);
  });

  it("moveCard to different column moves card and removes from source", () => {
    const { result } = renderHook(() => useBoard());
    const sourceColBefore = result.current.columns[0].cards.length;
    const destColBefore = result.current.columns[4].cards.length;
    const cardToMove = result.current.columns[0].cards[0];
    act(() => {
      result.current.moveCard("col-1", "col-5", cardToMove.id, 0);
    });
    expect(result.current.columns[0].cards.length).toBe(sourceColBefore - 1);
    expect(result.current.columns[4].cards.length).toBe(destColBefore + 1);
    expect(result.current.columns[0].cards.find((c) => c.id === cardToMove.id)).toBeUndefined();
    expect(result.current.columns[4].cards[0].id).toBe(cardToMove.id);
  });

  it("moveCard to different column inserts at correct index", () => {
    const { result } = renderHook(() => useBoard());
    const cardToMove = result.current.columns[0].cards[0];
    act(() => {
      result.current.moveCard("col-1", "col-5", cardToMove.id, 1);
    });
    expect(result.current.columns[4].cards[1].id).toBe(cardToMove.id);
  });

  it("updateCard changes title and details in place", () => {
    const { result } = renderHook(() => useBoard());
    const card = result.current.columns[0].cards[0];
    act(() => {
      result.current.updateCard("col-1", card.id, "Updated Title", "Updated details");
    });
    const updated = result.current.columns[0].cards.find((c) => c.id === card.id);
    expect(updated?.title).toBe("Updated Title");
    expect(updated?.details).toBe("Updated details");
  });

  it("seed data is not mutated after operations", () => {
    const { result } = renderHook(() => useBoard());
    const originalSeedName = SEED_BOARD.columns[0].name;
    act(() => {
      result.current.renameColumn("col-1", "Changed");
    });
    expect(SEED_BOARD.columns[0].name).toBe(originalSeedName);
  });
});
