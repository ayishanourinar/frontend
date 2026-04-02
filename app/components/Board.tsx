"use client";

import { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { restrictToWindowEdges } from "@dnd-kit/modifiers";

import { useBoard } from "@/app/store/useBoard";
import { Card as CardType } from "@/app/types";
import Column from "./Column";
import CardComponent from "./Card";
import CardModal from "./CardModal";
import AddCardModal from "./AddCardModal";

interface SortableCardProps {
  card: CardType;
  colId: string;
  onDelete: () => void;
  onClick: () => void;
}

function SortableCard({ card, colId, onDelete, onClick }: SortableCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: card.id, data: { colId } });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef}>
      <CardComponent
        card={card}
        onClick={onClick}
        onDelete={onDelete}
        isDragging={isDragging}
        dragHandleProps={{ ...attributes, ...listeners }}
        style={style}
      />
    </div>
  );
}

interface DroppableColumnAreaProps {
  colId: string;
  children: React.ReactNode;
}

function DroppableColumnArea({ colId, children }: DroppableColumnAreaProps) {
  const { setNodeRef, isOver } = useDroppable({ id: colId });
  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col gap-2 flex-1 min-h-16 transition-colors ${
        isOver ? "bg-white/5 rounded-b-xl" : ""
      }`}
    >
      {children}
    </div>
  );
}

export default function Board() {
  const { columns, renameColumn, addCard, deleteCard, moveCard, updateCard } =
    useBoard();

  const [activeCard, setActiveCard] = useState<{ card: CardType; colId: string } | null>(
    null
  );
  const [editingCard, setEditingCard] = useState<{ card: CardType; colId: string } | null>(
    null
  );
  const [addingToCol, setAddingToCol] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  function findColIdByCardId(cardId: string): string | undefined {
    return columns.find((col) => col.cards.some((c) => c.id === cardId))?.id;
  }

  function handleDragStart(event: DragStartEvent) {
    const cardId = event.active.id as string;
    const colId = findColIdByCardId(cardId);
    if (!colId) return;
    const col = columns.find((c) => c.id === colId);
    const card = col?.cards.find((c) => c.id === cardId);
    if (card) setActiveCard({ card, colId });
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveCard(null);
    const { active, over } = event;
    if (!over) return;

    const cardId = active.id as string;
    const overId = over.id as string;

    const sourceColId = findColIdByCardId(cardId);
    if (!sourceColId) return;

    // Determine dest column — over could be a card ID or a column ID
    const isOverColumn = columns.some((c) => c.id === overId);
    const destColId = isOverColumn
      ? overId
      : findColIdByCardId(overId) ?? sourceColId;

    const destCol = columns.find((c) => c.id === destColId);
    if (!destCol) return;

    if (isOverColumn) {
      // Drop onto empty column or column container — append
      moveCard(sourceColId, destColId, cardId, destCol.cards.length);
    } else {
      // Drop onto another card — insert at that card's index
      const overIndex = destCol.cards.findIndex((c) => c.id === overId);
      const insertIndex = overIndex >= 0 ? overIndex : destCol.cards.length;
      moveCard(sourceColId, destColId, cardId, insertIndex);
    }
  }

  return (
    <div className="flex-1 overflow-x-auto px-6 py-8">
      <div className="flex items-start gap-5 min-w-max">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          modifiers={[restrictToWindowEdges]}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          {columns.map((col) => (
            <Column
              key={col.id}
              column={col}
              onRename={renameColumn}
              onAddCard={(colId) => setAddingToCol(colId)}
            >
              <SortableContext
                items={col.cards.map((c) => c.id)}
                strategy={verticalListSortingStrategy}
              >
                <DroppableColumnArea colId={col.id}>
                  {col.cards.map((card) => (
                    <SortableCard
                      key={card.id}
                      card={card}
                      colId={col.id}
                      onDelete={() => deleteCard(col.id, card.id)}
                      onClick={() => setEditingCard({ card, colId: col.id })}
                    />
                  ))}
                </DroppableColumnArea>
              </SortableContext>
            </Column>
          ))}

          <DragOverlay modifiers={[restrictToWindowEdges]}>
            {activeCard && (
              <CardComponent
                card={activeCard.card}
                isOverlay
                onClick={() => {}}
                onDelete={() => {}}
              />
            )}
          </DragOverlay>
        </DndContext>
      </div>

      {editingCard && (
        <CardModal
          card={editingCard.card}
          colId={editingCard.colId}
          onSave={updateCard}
          onClose={() => setEditingCard(null)}
        />
      )}

      {addingToCol && (
        <AddCardModal
          colId={addingToCol}
          onAdd={addCard}
          onClose={() => setAddingToCol(null)}
        />
      )}
    </div>
  );
}
