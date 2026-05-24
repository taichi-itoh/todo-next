import TodoList from "@/components/TodoList";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#eef0f8] dark:bg-gray-950 flex flex-col items-center px-4 py-14">
      <div className="w-full max-w-xl">
        <div className="mb-6 text-center">
          <h1 className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">
            My Todos
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            ダブルクリックでインライン編集・Enter で追加
          </p>
        </div>

        <TodoList />

        <p className="mt-4 text-center text-xs text-gray-400 dark:text-gray-600">
          ダブルクリック → 編集　・　Enter → 保存　・　Esc → キャンセル
        </p>
      </div>
    </main>
  );
}
