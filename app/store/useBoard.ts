"use client";

import { useState } from "react";
import { BoardState, Card } from "@/app/types";
import { SEED_BOARD } from "@/app/data/seed";

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export function useBoard() {
  const [state, setState] = useState<BoardState>(() => deepClone(SEED_BOARD));

  function renameColumn(colId: string, name: string) {
    setState((prev) => ({
      columns: prev.columns.map((col) =>
        col.id === colId ? { ...col, name } : col
      ),
    }));
  }

  function addCard(colId: string, title: string, details: string) {
    const newCard: Card = {
      id: `card-${Date.now()}`,
      title,
      details,
    };
    setState((prev) => ({
      columns: prev.columns.map((col) =>
        col.id === colId ? { ...col, cards: [...col.cards, newCard] } : col
      ),
    }));
  }

  function deleteCard(colId: string, cardId: string) {
    setState((prev) => ({
      columns: prev.columns.map((col) =>
        col.id === colId
          ? { ...col, cards: col.cards.filter((c) => c.id !== cardId) }
          : col
      ),
    }));
  }

  function moveCard(
    sourceColId: string,
    destColId: string,
    cardId: string,
    newIndex: number
  ) {
    setState((prev) => {
      const sourceCol = prev.columns.find((c) => c.id === sourceColId);
      if (!sourceCol) return prev;
      const card = sourceCol.cards.find((c) => c.id === cardId);
      if (!card) return prev;

      if (sourceColId === destColId) {
        const cards = sourceCol.cards.filter((c) => c.id !== cardId);
        cards.splice(newIndex, 0, card);
        return {
          columns: prev.columns.map((col) =>
            col.id === sourceColId ? { ...col, cards } : col
          ),
        };
      }

      const newColumns = prev.columns.map((col) => {
        if (col.id === sourceColId) {
          return { ...col, cards: col.cards.filter((c) => c.id !== cardId) };
        }
        if (col.id === destColId) {
          const cards = [...col.cards];
          cards.splice(newIndex, 0, card);
          return { ...col, cards };
        }
        return col;
      });

      return { columns: newColumns };
    });
  }

  function updateCard(colId: string, cardId: string, title: string, details: string) {
    setState((prev) => ({
      columns: prev.columns.map((col) =>
        col.id === colId
          ? {
              ...col,
              cards: col.cards.map((c) =>
                c.id === cardId ? { ...c, title, details } : c
              ),
            }
          : col
      ),
    }));
  }

  return {
    columns: state.columns,
    renameColumn,
    addCard,
    deleteCard,
    moveCard,
    updateCard,
  };
}
