"use client";

import { Trash2 } from "lucide-react";
import { Card as CardType } from "@/app/types";
import { cn } from "@/app/lib/cn";

interface CardProps {
  card: CardType;
  onClick: () => void;
  onDelete: () => void;
  isDragging?: boolean;
  isOverlay?: boolean;
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>;
  style?: React.CSSProperties;
}

export default function Card({
  card,
  onClick,
  onDelete,
  isDragging,
  isOverlay,
  dragHandleProps,
  style,
}: CardProps) {
  return (
    <div
      data-testid={isOverlay ? undefined : `card-${card.id}`}
      style={style}
      className={cn(
        "group relative bg-white rounded-lg p-3 shadow-sm border border-gray-100",
        "hover:shadow-md hover:border-[#209dd7]/30 transition-all duration-150 cursor-pointer",
        isDragging && "opacity-40"
      )}
      {...dragHandleProps}
    >
      <div onClick={onClick} className="pr-6">
        <p className="text-sm font-semibold text-[#032147] leading-snug mb-1">
          {card.title}
        </p>
        {card.details && (
          <p className="text-xs text-[#888888] leading-relaxed line-clamp-2">
            {card.details}
          </p>
        )}
      </div>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="absolute top-2 right-2 p-1 rounded opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 hover:bg-red-50 transition-all"
        aria-label="Delete card"
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}
