"use client";

import { useState, useRef } from "react";
import type { Priority } from "@/types/todo";

interface Props {
  onAdd: (text: string, priority: Priority, dueDate?: string) => void;
}

const PRIORITIES = [
  { value: "high" as Priority, label: "高", dot: "bg-red-500", activeBorder: "border-red-400", activeText: "text-red-600" },
  { value: "medium" as Priority, label: "中", dot: "bg-orange-400", activeBorder: "border-orange-400", activeText: "text-orange-600" },
  { value: "low" as Priority, label: "低", dot: "bg-green-500", activeBorder: "border-green-400", activeText: "text-green-600" },
];

export default function TodoInput({ onAdd }: Props) {
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState("");
  const composingRef = useRef(false);

  const submit = () => {
    if (!text.trim()) return;
    onAdd(text, priority, dueDate || undefined);
    setText("");
    setDueDate("");
  };

  return (
    <div className="p-4 space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onCompositionStart={() => { composingRef.current = true; }}
          onCompositionEnd={() => { composingRef.current = false; }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !composingRef.current) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder="新しいタスクを追加..."
          className="flex-1 rounded-xl border-2 border-indigo-400 px-4 py-3 text-sm outline-none focus:border-indigo-500 placeholder:text-gray-400 dark:bg-gray-900 dark:text-white dark:border-indigo-500"
        />
        <button
          type="button"
          onClick={submit}
          disabled={!text.trim()}
          aria-label="追加"
          className="rounded-xl bg-indigo-600 p-3 text-white shadow-sm transition hover:bg-indigo-500 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {PRIORITIES.map((p) => {
          const active = priority === p.value;
          return (
            <button
              key={p.value}
              type="button"
              onClick={() => setPriority(p.value)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition ${
                active
                  ? `${p.activeBorder} ${p.activeText} bg-white dark:bg-gray-900`
                  : "border-gray-200 text-gray-500 hover:border-gray-300 dark:border-gray-600 dark:text-gray-400"
              }`}
            >
              <span className={`h-2 w-2 rounded-full flex-shrink-0 ${p.dot}`} />
              {p.label}
            </button>
          );
        })}

        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="rounded-full border border-gray-200 px-3 py-1.5 text-sm text-gray-500 outline-none focus:border-indigo-400 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-300 dark:focus:border-indigo-500"
        />
      </div>
    </div>
  );
}
