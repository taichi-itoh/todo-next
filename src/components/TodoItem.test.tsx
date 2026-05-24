import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import TodoItem from "@/components/TodoItem";
import type { Todo } from "@/types/todo";

const activeTodo: Todo = {
  id: "test-id-1",
  text: "テストタスク",
  completed: false,
  priority: "medium",
  createdAt: Date.now(),
};

const completedTodo: Todo = { ...activeTodo, completed: true };

const defaultHandlers = {
  onToggle: vi.fn(),
  onDelete: vi.fn(),
  onUpdate: vi.fn(),
};

describe("TodoItem", () => {
  describe("表示", () => {
    it("TODOのテキストが表示される", () => {
      render(<TodoItem todo={activeTodo} {...defaultHandlers} />);
      expect(screen.getByText("テストタスク")).toBeInTheDocument();
    });

    it("未完了タスクのトグルボタンは「完了にする」ラベルを持つ", () => {
      render(<TodoItem todo={activeTodo} {...defaultHandlers} />);
      expect(screen.getByRole("button", { name: "完了にする" })).toBeInTheDocument();
    });

    it("完了済みタスクのトグルボタンは「未完了に戻す」ラベルを持つ", () => {
      render(<TodoItem todo={completedTodo} {...defaultHandlers} />);
      expect(screen.getByRole("button", { name: "未完了に戻す" })).toBeInTheDocument();
    });

    it("完了済みタスクのテキストに打ち消し線が付く", () => {
      render(<TodoItem todo={completedTodo} {...defaultHandlers} />);
      expect(screen.getByText("テストタスク")).toHaveClass("line-through");
    });

    it("未完了タスクのテキストに打ち消し線は付かない", () => {
      render(<TodoItem todo={activeTodo} {...defaultHandlers} />);
      expect(screen.getByText("テストタスク")).not.toHaveClass("line-through");
    });

    it("期日が設定されている場合に月/日形式で表示される", () => {
      const todoWithDue: Todo = { ...activeTodo, dueDate: "2026-12-31" };
      render(<TodoItem todo={todoWithDue} {...defaultHandlers} />);
      expect(screen.getByText(/12.*31/)).toBeInTheDocument();
    });

    it("期日が設定されていない場合は日付テキストが表示されない", () => {
      render(<TodoItem todo={activeTodo} {...defaultHandlers} />);
      expect(screen.queryByText(/\d+\/\d+/)).not.toBeInTheDocument();
    });

    it("完了済みタスクには編集ボタンが表示されない", () => {
      render(<TodoItem todo={completedTodo} {...defaultHandlers} />);
      expect(screen.queryByRole("button", { name: "編集" })).not.toBeInTheDocument();
    });
  });

  describe("トグル・削除操作", () => {
    it("トグルボタンクリックで onToggle がIDとともに呼ばれる", async () => {
      const onToggle = vi.fn();
      const user = userEvent.setup();
      render(<TodoItem todo={activeTodo} {...defaultHandlers} onToggle={onToggle} />);

      await user.click(screen.getByRole("button", { name: "完了にする" }));

      expect(onToggle).toHaveBeenCalledOnce();
      expect(onToggle).toHaveBeenCalledWith("test-id-1");
    });

    it("削除ボタンクリックで onDelete がIDとともに呼ばれる", async () => {
      const onDelete = vi.fn();
      const user = userEvent.setup();
      render(<TodoItem todo={activeTodo} {...defaultHandlers} onDelete={onDelete} />);

      await user.click(screen.getByRole("button", { name: "削除" }));

      expect(onDelete).toHaveBeenCalledOnce();
      expect(onDelete).toHaveBeenCalledWith("test-id-1");
    });
  });

  describe("インライン編集", () => {
    it("テキストをダブルクリックすると編集用inputが表示される", async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={activeTodo} {...defaultHandlers} />);

      await user.dblClick(screen.getByText("テストタスク"));

      expect(screen.getByDisplayValue("テストタスク")).toBeInTheDocument();
    });

    it("完了済みタスクのテキストをダブルクリックしても編集モードにならない", async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={completedTodo} {...defaultHandlers} />);

      await user.dblClick(screen.getByText("テストタスク"));

      expect(screen.queryByDisplayValue("テストタスク")).not.toBeInTheDocument();
    });

    it("編集してEnterキーを押すと onUpdate が新しいテキストで呼ばれる", async () => {
      const onUpdate = vi.fn();
      const user = userEvent.setup();
      render(<TodoItem todo={activeTodo} {...defaultHandlers} onUpdate={onUpdate} />);

      await user.dblClick(screen.getByText("テストタスク"));
      const editInput = screen.getByDisplayValue("テストタスク");
      await user.clear(editInput);
      await user.type(editInput, "更新されたタスク{Enter}");

      expect(onUpdate).toHaveBeenCalledWith("test-id-1", "更新されたタスク");
    });

    it("テキストを変更せずEnterを押しても onUpdate は呼ばれない", async () => {
      const onUpdate = vi.fn();
      const user = userEvent.setup();
      render(<TodoItem todo={activeTodo} {...defaultHandlers} onUpdate={onUpdate} />);

      await user.dblClick(screen.getByText("テストタスク"));
      await user.keyboard("{Enter}");

      expect(onUpdate).not.toHaveBeenCalled();
    });

    it("空白のみに変更してEnterを押しても onUpdate は呼ばれない", async () => {
      const onUpdate = vi.fn();
      const user = userEvent.setup();
      render(<TodoItem todo={activeTodo} {...defaultHandlers} onUpdate={onUpdate} />);

      await user.dblClick(screen.getByText("テストタスク"));
      const editInput = screen.getByDisplayValue("テストタスク");
      await user.clear(editInput);
      await user.type(editInput, "   {Enter}");

      expect(onUpdate).not.toHaveBeenCalled();
    });

    it("Escapeキーで編集をキャンセルすると元のテキストに戻る", async () => {
      const onUpdate = vi.fn();
      const user = userEvent.setup();
      render(<TodoItem todo={activeTodo} {...defaultHandlers} onUpdate={onUpdate} />);

      await user.dblClick(screen.getByText("テストタスク"));
      const editInput = screen.getByDisplayValue("テストタスク");
      await user.clear(editInput);
      await user.type(editInput, "変更中のテキスト");
      await user.keyboard("{Escape}");

      expect(onUpdate).not.toHaveBeenCalled();
      expect(screen.getByText("テストタスク")).toBeInTheDocument();
    });

    it("編集後にEditボタンクリックでも編集モードに入れる", async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={activeTodo} {...defaultHandlers} />);

      await user.click(screen.getByRole("button", { name: "編集" }));

      expect(screen.getByDisplayValue("テストタスク")).toBeInTheDocument();
    });
  });
});
