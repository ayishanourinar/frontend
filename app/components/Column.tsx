"use client";

import { useState, useRef, useEffect } from "react";
import { Plus } from "lucide-react";
import { Column as ColumnType } from "@/app/types";

interface ColumnProps {
  column: ColumnType;
  onRename: (colId: string, name: string) => void;
  onAddCard: (colId: string) => void;
  children: React.ReactNode;
}

export default function Column({
  column,
  onRename,
  onAddCard,
  children,
}: ColumnProps) {
  const [editing, setEditing] = useState(false);
  const [nameValue, setNameValue] = useState(column.name);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  function startEditing() {
    setNameValue(column.name);
    setEditing(true);
  }

  function commitRename() {
    const trimmed = nameValue.trim();
    if (trimmed && trimmed !== column.name) {
      onRename(column.id, trimmed);
    }
    setEditing(false);
  }

  return (
    <div
      data-testid={`column-${column.id}`}
      className="flex flex-col w-72 shrink-0 rounded-xl bg-white/8 border border-white/10"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3 border-l-4 border-[#209dd7] rounded-tl-xl">
        {editing ? (
          <input
            ref={inputRef}
            data-testid={`column-rename-input-${column.id}`}
            value={nameValue}
            onChange={(e) => setNameValue(e.target.value)}
            onBlur={commitRename}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitRename();
              if (e.key === "Escape") setEditing(false);
            }}
            className="flex-1 bg-transparent text-white font-semibold text-sm focus:outline-none border-b border-[#209dd7]"
          />
        ) : (
          <h2
            data-testid={`column-name-${column.id}`}
            className="flex-1 text-white font-semibold text-sm cursor-pointer hover:text-[#209dd7] transition-colors truncate"
            onClick={startEditing}
            title="Click to rename"
          >
            {column.name}
          </h2>
        )}
        <span
          data-testid={`column-count-${column.id}`}
          className="ml-2 text-xs font-medium text-[#888888] bg-white/10 rounded-full px-2 py-0.5 shrink-0"
        >
          {column.cards.length}
        </span>
      </div>

      {/* Cards area */}
      <div
        data-testid={`column-cards-${column.id}`}
        className="flex flex-col gap-2 px-3 py-2 flex-1 overflow-y-auto max-h-[calc(100vh-220px)]"
      >
        {children}
      </div>

      {/* Footer */}
      <div className="px-3 pb-3 pt-1">
        <button
          data-testid={`add-card-btn-${column.id}`}
          onClick={() => onAddCard(column.id)}
          className="w-full flex items-center justify-center gap-1.5 text-xs text-[#209dd7] border border-dashed border-[#209dd7]/40 rounded-lg py-2 hover:bg-[#209dd7]/10 hover:border-[#209dd7] transition-all"
        >
          <Plus size={13} />
          Add Card
        </button>
      </div>
    </div>
  );
}
