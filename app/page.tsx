"use client";

import Board from "@/app/components/Board";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "#032147" }}>
      <header className="px-6 py-4 border-b border-white/10 shrink-0">
        <h1 className="text-xl font-bold text-white tracking-tight">
          <span style={{ color: "#ecad0a" }}>Kanban</span> Board
        </h1>
      </header>
      <Board />
    </div>
  );
}
