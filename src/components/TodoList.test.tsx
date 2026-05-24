import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, beforeEach } from "vitest";
import TodoList from "@/components/TodoList";

async function renderLoaded() {
  render(<TodoList />);
  // useTodos の useEffect（loaded=true）が完了するまで待つ
  await act(async () => {});
}

describe("TodoList", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("初期表示", () => {
    it("タスクがない場合に空の状態メッセージが表示される", async () => {
      await renderLoaded();
      expect(screen.getByText("タスクがありません！上から追加してください")).toBeInTheDocument();
    });

    it("フッターに「0件未完了」と表示される", async () => {
      await renderLoaded();
      expect(screen.getByText("0件未完了")).toBeInTheDocument();
    });

    it("完了済みタスクがない場合「完了済みを削除」ボタンは表示されない", async () => {
      await renderLoaded();
      expect(screen.queryByRole("button", { name: "完了済みを削除" })).not.toBeInTheDocument();
    });
  });

  describe("タスク追加", () => {
    it("Enterキーで追加したタスクがリストに表示される", async () => {
      const user = userEvent.setup();
      await renderLoaded();

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "買い物{Enter}");

      expect(screen.getByText("買い物")).toBeInTheDocument();
    });

    it("タスクを追加すると未完了件数が増える", async () => {
      const user = userEvent.setup();
      await renderLoaded();

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "タスクA{Enter}");
      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "タスクB{Enter}");

      expect(screen.getByText("2件未完了")).toBeInTheDocument();
    });
  });

  describe("タスク完了", () => {
    it("タスクを完了にすると未完了件数が減る", async () => {
      const user = userEvent.setup();
      await renderLoaded();

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "タスク{Enter}");
      await user.click(screen.getByRole("button", { name: "完了にする" }));

      expect(screen.getByText("0件未完了")).toBeInTheDocument();
    });

    it("完了済みタスクがある場合「完了済みを削除」ボタンが表示される", async () => {
      const user = userEvent.setup();
      await renderLoaded();

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "タスク{Enter}");
      await user.click(screen.getByRole("button", { name: "完了にする" }));

      expect(screen.getByRole("button", { name: "完了済みを削除" })).toBeInTheDocument();
    });

    it("「完了済みを削除」クリックで完了タスクが削除される", async () => {
      const user = userEvent.setup();
      await renderLoaded();

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "削除されるタスク{Enter}");
      await user.click(screen.getByRole("button", { name: "完了にする" }));
      await user.click(screen.getByRole("button", { name: "完了済みを削除" }));

      expect(screen.queryByText("削除されるタスク")).not.toBeInTheDocument();
    });
  });

  describe("フィルター", () => {
    it("「未完了」フィルターで未完了タスクのみ表示される", async () => {
      const user = userEvent.setup();
      await renderLoaded();

      // "完了タスク" → "未完了タスク" の順に追加（最新が先頭）
      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "未完了タスク{Enter}");
      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "完了タスク{Enter}");

      // 先頭（完了タスク）を完了にする
      const toggleButtons = screen.getAllByRole("button", { name: "完了にする" });
      await user.click(toggleButtons[0]);

      await user.click(screen.getByRole("button", { name: "未完了" }));

      expect(screen.getByText("未完了タスク")).toBeInTheDocument();
      expect(screen.queryByText("完了タスク")).not.toBeInTheDocument();
    });

    it("「完了」フィルターで完了タスクのみ表示される", async () => {
      const user = userEvent.setup();
      await renderLoaded();

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "未完了タスク{Enter}");
      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "完了タスク{Enter}");

      const toggleButtons = screen.getAllByRole("button", { name: "完了にする" });
      await user.click(toggleButtons[0]);

      await user.click(screen.getByRole("button", { name: "完了" }));

      expect(screen.queryByText("未完了タスク")).not.toBeInTheDocument();
      expect(screen.getByText("完了タスク")).toBeInTheDocument();
    });

    it("フィルター結果が空の場合「条件に一致するタスクがありません」と表示される", async () => {
      const user = userEvent.setup();
      await renderLoaded();

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "タスク{Enter}");
      await user.click(screen.getByRole("button", { name: "完了" }));

      expect(screen.getByText("条件に一致するタスクがありません")).toBeInTheDocument();
    });
  });

  describe("検索", () => {
    it("検索欄に入力するとテキストが一致するタスクのみ表示される", async () => {
      const user = userEvent.setup();
      await renderLoaded();

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "買い物{Enter}");
      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "掃除{Enter}");

      await user.type(screen.getByPlaceholderText("検索..."), "買い");

      expect(screen.getByText("買い物")).toBeInTheDocument();
      expect(screen.queryByText("掃除")).not.toBeInTheDocument();
    });

    it("検索は大文字・小文字を区別しない", async () => {
      const user = userEvent.setup();
      await renderLoaded();

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "Meeting{Enter}");

      await user.type(screen.getByPlaceholderText("検索..."), "meeting");

      expect(screen.getByText("Meeting")).toBeInTheDocument();
    });

    it("検索結果が空の場合「条件に一致するタスクがありません」と表示される", async () => {
      const user = userEvent.setup();
      await renderLoaded();

      await user.type(screen.getByPlaceholderText("新しいタスクを追加..."), "買い物{Enter}");
      await user.type(screen.getByPlaceholderText("検索..."), "存在しないキーワード");

      expect(screen.getByText("条件に一致するタスクがありません")).toBeInTheDocument();
    });
  });
});
