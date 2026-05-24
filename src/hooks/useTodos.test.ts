import { renderHook, act } from "@testing-library/react";
import { describe, it, expect, beforeEach } from "vitest";
import { useTodos } from "@/hooks/useTodos";

describe("useTodos", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("addTodo", () => {
    it("新しいTODOをリストの先頭に追加する", () => {
      const { result } = renderHook(() => useTodos());

      act(() => { result.current.addTodo("タスクA", "medium"); });
      act(() => { result.current.addTodo("タスクB", "high"); });

      expect(result.current.todos[0].text).toBe("タスクB");
      expect(result.current.todos[1].text).toBe("タスクA");
    });

    it("テキストの前後の空白をトリムする", () => {
      const { result } = renderHook(() => useTodos());

      act(() => { result.current.addTodo("  タスク  ", "low"); });

      expect(result.current.todos[0].text).toBe("タスク");
    });

    it("completed=false で追加される", () => {
      const { result } = renderHook(() => useTodos());

      act(() => { result.current.addTodo("新しいタスク", "medium"); });

      expect(result.current.todos[0].completed).toBe(false);
    });

    it("指定した優先度が設定される", () => {
      const { result } = renderHook(() => useTodos());

      act(() => { result.current.addTodo("高優先タスク", "high"); });

      expect(result.current.todos[0].priority).toBe("high");
    });

    it("期日を指定して追加できる", () => {
      const { result } = renderHook(() => useTodos());

      act(() => { result.current.addTodo("期限付きタスク", "medium", "2026-12-31"); });

      expect(result.current.todos[0].dueDate).toBe("2026-12-31");
    });

    it("期日なしの場合 dueDate は undefined", () => {
      const { result } = renderHook(() => useTodos());

      act(() => { result.current.addTodo("期限なしタスク", "low"); });

      expect(result.current.todos[0].dueDate).toBeUndefined();
    });

    it("追加した todo は一意の id を持つ", () => {
      const { result } = renderHook(() => useTodos());

      act(() => {
        result.current.addTodo("タスクA", "low");
        result.current.addTodo("タスクB", "low");
      });

      const [a, b] = result.current.todos;
      expect(a.id).not.toBe(b.id);
    });
  });

  describe("toggleTodo", () => {
    it("未完了のTODOを完了にする", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("タスク", "medium"); });
      const id = result.current.todos[0].id;

      act(() => { result.current.toggleTodo(id); });

      expect(result.current.todos[0].completed).toBe(true);
    });

    it("完了済みのTODOを未完了に戻す", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("タスク", "medium"); });
      const id = result.current.todos[0].id;

      act(() => { result.current.toggleTodo(id); });
      act(() => { result.current.toggleTodo(id); });

      expect(result.current.todos[0].completed).toBe(false);
    });

    it("指定したID以外のTODOは変更されない", () => {
      const { result } = renderHook(() => useTodos());
      act(() => {
        result.current.addTodo("タスクA", "low");
        result.current.addTodo("タスクB", "high");
      });
      const idA = result.current.todos.find((t) => t.text === "タスクA")!.id;

      act(() => { result.current.toggleTodo(idA); });

      const taskB = result.current.todos.find((t) => t.text === "タスクB")!;
      expect(taskB.completed).toBe(false);
    });
  });

  describe("deleteTodo", () => {
    it("指定したTODOをリストから削除する", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("タスク", "medium"); });
      const id = result.current.todos[0].id;

      act(() => { result.current.deleteTodo(id); });

      expect(result.current.todos).toHaveLength(0);
    });

    it("存在しないIDを指定してもエラーにならず他のTODOは残る", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("タスク", "medium"); });

      act(() => { result.current.deleteTodo("non-existent-id"); });

      expect(result.current.todos).toHaveLength(1);
    });
  });

  describe("updateTodo", () => {
    it("指定したTODOのテキストを更新する", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("古いテキスト", "medium"); });
      const id = result.current.todos[0].id;

      act(() => { result.current.updateTodo(id, "新しいテキスト"); });

      expect(result.current.todos[0].text).toBe("新しいテキスト");
    });

    it("更新テキストの前後の空白をトリムする", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("タスク", "medium"); });
      const id = result.current.todos[0].id;

      act(() => { result.current.updateTodo(id, "  更新テキスト  "); });

      expect(result.current.todos[0].text).toBe("更新テキスト");
    });
  });

  describe("clearCompleted", () => {
    it("完了済みTODOをすべて削除し未完了TODOは残す", () => {
      const { result } = renderHook(() => useTodos());
      act(() => {
        result.current.addTodo("タスクA", "medium");
        result.current.addTodo("タスクB", "high");
        result.current.addTodo("タスクC", "low");
      });
      const idA = result.current.todos.find((t) => t.text === "タスクA")!.id;
      const idC = result.current.todos.find((t) => t.text === "タスクC")!.id;
      act(() => {
        result.current.toggleTodo(idA);
        result.current.toggleTodo(idC);
      });

      act(() => { result.current.clearCompleted(); });

      expect(result.current.todos).toHaveLength(1);
      expect(result.current.todos[0].text).toBe("タスクB");
    });

    it("未完了TODOのみの場合は何も削除されない", () => {
      const { result } = renderHook(() => useTodos());
      act(() => { result.current.addTodo("未完了タスク", "medium"); });

      act(() => { result.current.clearCompleted(); });

      expect(result.current.todos).toHaveLength(1);
    });
  });

  describe("localStorage 連携", () => {
    it("TODOをlocalStorageに保存する", () => {
      const { result } = renderHook(() => useTodos());

      act(() => { result.current.addTodo("保存テスト", "medium"); });

      const stored = JSON.parse(localStorage.getItem("todos") ?? "[]");
      expect(stored[0].text).toBe("保存テスト");
    });

    it("localStorage に保存済みのTODOをマウント時に読み込む", async () => {
      localStorage.setItem(
        "todos",
        JSON.stringify([
          {
            id: "1",
            text: "保存済みタスク",
            completed: false,
            priority: "high",
            createdAt: Date.now(),
          },
        ])
      );

      const { result } = renderHook(() => useTodos());
      await act(async () => {});

      expect(result.current.todos[0].text).toBe("保存済みタスク");
    });

    it("localStorageが壊れていてもエラーにならず空リストで起動する", async () => {
      localStorage.setItem("todos", "invalid json {{{");

      const { result } = renderHook(() => useTodos());
      await act(async () => {});

      expect(result.current.todos).toHaveLength(0);
      expect(result.current.loaded).toBe(true);
    });
  });
});
