import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import TodoFilter from "@/components/TodoFilter";

const defaultProps = {
  current: "all" as const,
  onChange: vi.fn(),
  searchQuery: "",
  onSearch: vi.fn(),
};

describe("TodoFilter", () => {
  describe("初期表示", () => {
    it("検索入力欄が表示される", () => {
      render(<TodoFilter {...defaultProps} />);
      expect(screen.getByPlaceholderText("検索...")).toBeInTheDocument();
    });

    it("「すべて」「未完了」「完了」ボタンが表示される", () => {
      render(<TodoFilter {...defaultProps} />);
      expect(screen.getByRole("button", { name: "すべて" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "未完了" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "完了" })).toBeInTheDocument();
    });

    it('current="all" のとき「すべて」ボタンが選択色（indigo）になる', () => {
      render(<TodoFilter {...defaultProps} current="all" />);
      expect(screen.getByRole("button", { name: "すべて" })).toHaveClass("text-indigo-600");
    });

    it('current="active" のとき「未完了」ボタンが選択色（indigo）になる', () => {
      render(<TodoFilter {...defaultProps} current="active" />);
      expect(screen.getByRole("button", { name: "未完了" })).toHaveClass("text-indigo-600");
    });

    it('current="completed" のとき「完了」ボタンが選択色（indigo）になる', () => {
      render(<TodoFilter {...defaultProps} current="completed" />);
      expect(screen.getByRole("button", { name: "完了" })).toHaveClass("text-indigo-600");
    });

    it("searchQuery が渡された値で検索欄が表示される", () => {
      render(<TodoFilter {...defaultProps} searchQuery="テスト" />);
      expect(screen.getByPlaceholderText("検索...")).toHaveValue("テスト");
    });
  });

  describe("フィルターボタン操作", () => {
    it('「未完了」クリックで onChange が "active" で呼ばれる', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(<TodoFilter {...defaultProps} onChange={onChange} />);

      await user.click(screen.getByRole("button", { name: "未完了" }));

      expect(onChange).toHaveBeenCalledWith("active");
    });

    it('「完了」クリックで onChange が "completed" で呼ばれる', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(<TodoFilter {...defaultProps} onChange={onChange} />);

      await user.click(screen.getByRole("button", { name: "完了" }));

      expect(onChange).toHaveBeenCalledWith("completed");
    });

    it('「すべて」クリックで onChange が "all" で呼ばれる', async () => {
      const onChange = vi.fn();
      const user = userEvent.setup();
      render(<TodoFilter {...defaultProps} onChange={onChange} current="active" />);

      await user.click(screen.getByRole("button", { name: "すべて" }));

      expect(onChange).toHaveBeenCalledWith("all");
    });
  });

  describe("検索入力", () => {
    it("検索欄に入力すると onSearch が入力値で呼ばれる", () => {
      const onSearch = vi.fn();
      render(<TodoFilter {...defaultProps} onSearch={onSearch} />);

      // controlled input のため fireEvent.change でまとめて変更
      fireEvent.change(screen.getByPlaceholderText("検索..."), {
        target: { value: "買い物" },
      });

      expect(onSearch).toHaveBeenCalledWith("買い物");
    });

    it("検索欄をクリアすると onSearch が空文字で呼ばれる", () => {
      const onSearch = vi.fn();
      render(<TodoFilter {...defaultProps} onSearch={onSearch} searchQuery="タスク" />);

      fireEvent.change(screen.getByPlaceholderText("検索..."), {
        target: { value: "" },
      });

      expect(onSearch).toHaveBeenCalledWith("");
    });
  });
});
