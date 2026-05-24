"use client";

import { useState, useMemo } from "react";
import { useTodos } from "@/hooks/useTodos";
import TodoInput from "./TodoInput";
import TodoItem from "./TodoItem";
import TodoFilter, { type Filter } from "./TodoFilter";
import type { Priority } from "@/types/todo";

export default function TodoList() {
  const { todos, loaded, addTodo, toggleTodo, deleteTodo, updateTodo, clearCompleted } =
    useTodos();
  const [filter, setFilter] = useState<Filter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = useMemo(() => {
    return todos.filter((t) => {
      const matchesFilter =
        filter === "active" ? !t.completed :
        filter === "completed" ? t.completed :
        true;
      const matchesSearch =
        searchQuery === "" ||
        t.text.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [todos, filter, searchQuery]);

  const counts = useMemo(() => ({
    all: todos.length,
    active: todos.filter((t) => !t.completed).length,
    completed: todos.filter((t) => t.completed).length,
  }), [todos]);

  const handleAdd = (text: string, priority: Priority, dueDate?: string) => {
    addTodo(text, priority, dueDate);
  };

  if (!loaded) return null;

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden dark:bg-gray-800 dark:shadow-gray-900/50">
      <TodoInput onAdd={handleAdd} />

      <hr className="border-gray-100 dark:border-gray-700" />

      <TodoFilter
        current={filter}
        onChange={setFilter}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
      />

      <hr className="border-gray-100 dark:border-gray-700" />

      <div className="min-h-[280px]">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-[280px] gap-3">
            <span className="text-5xl">📝</span>
            <p className="text-sm text-gray-400">
              {todos.length === 0
                ? "タスクがありません！上から追加してください"
                : "条件に一致するタスクがありません"}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-50 dark:divide-gray-700/50">
            {filtered.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
                onUpdate={updateTodo}
              />
            ))}
          </ul>
        )}
      </div>

      <hr className="border-gray-100 dark:border-gray-700" />

      <div className="px-4 py-3 flex items-center justify-between">
        <span className="text-sm text-gray-400 dark:text-gray-500">
          {counts.active}件未完了
        </span>
        {counts.completed > 0 && (
          <button
            onClick={clearCompleted}
            className="text-xs text-gray-400 hover:text-red-500 transition"
          >
            完了済みを削除
          </button>
        )}
      </div>
    </div>
  );
}
