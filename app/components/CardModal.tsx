"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useState, useEffect } from "react";
import { Card } from "@/app/types";

interface CardModalProps {
  card: Card;
  colId: string;
  onSave: (colId: string, cardId: string, title: string, details: string) => void;
  onClose: () => void;
}

export default function CardModal({ card, colId, onSave, onClose }: CardModalProps) {
  const [title, setTitle] = useState(card.title);
  const [details, setDetails] = useState(card.details);

  useEffect(() => {
    setTitle(card.title);
    setDetails(card.details);
  }, [card]);

  function handleSave() {
    if (!title.trim()) return;
    onSave(colId, card.id, title.trim(), details.trim());
    onClose();
  }

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 z-40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md bg-white rounded-xl shadow-2xl p-6 focus:outline-none">
          <Dialog.Title className="text-lg font-semibold text-[#032147] mb-4">
            Edit Card
          </Dialog.Title>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#888888] mb-1">
                Title
              </label>
              <input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#032147] focus:outline-none focus:ring-2 focus:ring-[#209dd7]"
                placeholder="Card title"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#888888] mb-1">
                Details
              </label>
              <textarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={4}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#032147] focus:outline-none focus:ring-2 focus:ring-[#209dd7] resize-none"
                placeholder="Add more details..."
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Dialog.Close asChild>
              <button className="px-4 py-2 text-sm text-[#888888] hover:text-[#032147] transition-colors">
                Cancel
              </button>
            </Dialog.Close>
            <button
              onClick={handleSave}
              disabled={!title.trim()}
              className="px-4 py-2 text-sm font-medium bg-[#ecad0a] text-[#032147] rounded-lg hover:bg-[#d49c09] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
