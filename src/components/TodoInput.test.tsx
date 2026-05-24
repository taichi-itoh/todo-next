import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import TodoInput from "@/components/TodoInput";

describe("TodoInput", () => {
  describe("初期表示", () => {
    it("プレースホルダーテキストが表示される", () => {
      render(<TodoInput onAdd={vi.fn()} />);
      expect(screen.getByPlaceholderText("新しいタスクを追加...")).toBeInTheDocument();
    });

    it("優先度ボタン（高・中・低）が表示される", () => {
      render(<TodoInput onAdd={vi.fn()} />);
      expect(screen.getByRole("button", { name: /高/ })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /中/ })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /低/ })).toBeInTheDocument();
    });

    it("入力欄が空のとき追加ボタンが無効になる", () => {
      render(<TodoInput onAdd={vi.fn()} />);
      expect(screen.getByRole("button", { name: "追加" })).toBeDisabled();
    });
  });

  describe("テキスト入力", () => {
    it("入力値がリアルタイムで反映される", async () => {
      const user = userEvent.setup();
      render(<TodoInput onAdd={vi.fn()} />);

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "テストタスク");

      expect(screen.getByPlaceholderText("新しいタスクを追加...")).toHaveValue("テストタスク");
    });

    it("テキスト入力後に追加ボタンが有効になる", async () => {
      const user = userEvent.setup();
      render(<TodoInput onAdd={vi.fn()} />);

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "タスク");

      expect(screen.getByRole("button", { name: "追加" })).toBeEnabled();
    });

    it("空白のみの入力では追加ボタンが無効のまま", async () => {
      const user = userEvent.setup();
      render(<TodoInput onAdd={vi.fn()} />);

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "   ");

      expect(screen.getByRole("button", { name: "追加" })).toBeDisabled();
    });
  });

  describe("追加ボタンクリック", () => {
    it("テキストと優先度を渡して onAdd が呼ばれる（デフォルト優先度: 中）", async () => {
      const onAdd = vi.fn();
      const user = userEvent.setup();
      render(<TodoInput onAdd={onAdd} />);

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "買い物");
      await user.click(screen.getByRole("button", { name: "追加" }));

      expect(onAdd).toHaveBeenCalledOnce();
      expect(onAdd).toHaveBeenCalledWith("買い物", "medium", undefined);
    });

    it("追加後に入力欄がクリアされる", async () => {
      const user = userEvent.setup();
      render(<TodoInput onAdd={vi.fn()} />);

      const input = screen.getByPlaceholderText("新しいタスクを追加...");
      await user.type(input, "タスク");
      await user.click(screen.getByRole("button", { name: "追加" }));

      expect(input).toHaveValue("");
    });
  });

  describe("Enterキー送信", () => {
    it("Enter キーで onAdd が呼ばれる", async () => {
      const onAdd = vi.fn();
      const user = userEvent.setup();
      render(<TodoInput onAdd={onAdd} />);

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "掃除{Enter}");

      expect(onAdd).toHaveBeenCalledOnce();
      expect(onAdd).toHaveBeenCalledWith("掃除", "medium", undefined);
    });

    it("空白のみのテキストで Enter を押しても onAdd は呼ばれない", async () => {
      const onAdd = vi.fn();
      const user = userEvent.setup();
      render(<TodoInput onAdd={onAdd} />);

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "   ");
      await user.keyboard("{Enter}");

      expect(onAdd).not.toHaveBeenCalled();
    });

    it("IME変換中の Enter では onAdd が呼ばれない", () => {
      const onAdd = vi.fn();
      render(<TodoInput onAdd={onAdd} />);

      const input = screen.getByPlaceholderText("新しいタスクを追加...");
      fireEvent.compositionStart(input);
      fireEvent.change(input, { target: { value: "にほんご" } });
      // composingRef.current === true の状態でEnter
      fireEvent.keyDown(input, { key: "Enter" });

      expect(onAdd).not.toHaveBeenCalled();
    });

    it("IME変換確定後（compositionEnd）のEnterでは onAdd が呼ばれる", () => {
      const onAdd = vi.fn();
      render(<TodoInput onAdd={onAdd} />);

      const input = screen.getByPlaceholderText("新しいタスクを追加...");
      fireEvent.compositionStart(input);
      fireEvent.change(input, { target: { value: "日本語" } });
      fireEvent.compositionEnd(input);
      fireEvent.keyDown(input, { key: "Enter" });

      expect(onAdd).toHaveBeenCalledWith("日本語", "medium", undefined);
    });
  });

  describe("優先度選択", () => {
    it("「高」を選択すると high で onAdd が呼ばれる", async () => {
      const onAdd = vi.fn();
      const user = userEvent.setup();
      render(<TodoInput onAdd={onAdd} />);

      await user.click(screen.getByRole("button", { name: /高/ }));
      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "緊急タスク");
      await user.click(screen.getByRole("button", { name: "追加" }));

      expect(onAdd).toHaveBeenCalledWith("緊急タスク", "high", undefined);
    });

    it("「低」を選択すると low で onAdd が呼ばれる", async () => {
      const onAdd = vi.fn();
      const user = userEvent.setup();
      render(<TodoInput onAdd={onAdd} />);

      await user.click(screen.getByRole("button", { name: /低/ }));
      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "後回しタスク");
      await user.click(screen.getByRole("button", { name: "追加" }));

      expect(onAdd).toHaveBeenCalledWith("後回しタスク", "low", undefined);
    });
  });

  describe("期日入力", () => {
    it("期日を設定すると onAdd に dueDate が渡される", async () => {
      const onAdd = vi.fn();
      const user = userEvent.setup();
      const { container } = render(<TodoInput onAdd={onAdd} />);

      const dateInput = container.querySelector('input[type="date"]') as HTMLInputElement;
      fireEvent.change(dateInput, { target: { value: "2026-12-31" } });

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "年末タスク");
      await user.click(screen.getByRole("button", { name: "追加" }));

      expect(onAdd).toHaveBeenCalledWith("年末タスク", "medium", "2026-12-31");
    });
  });
});
