"use client";

export type Filter = "all" | "active" | "completed";

interface Props {
  current: Filter;
  onChange: (f: Filter) => void;
  searchQuery: string;
  onSearch: (q: string) => void;
}

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: "active", label: "未完了" },
  { value: "completed", label: "完了" },
];

export default function TodoFilter({ current, onChange, searchQuery, onSearch }: Props) {
  return (
    <div className="px-4 py-3 flex items-center gap-3">
      <div className="relative flex-1">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="検索..."
          className="w-full rounded-full border border-gray-200 bg-gray-50 pl-9 pr-4 py-2 text-sm outline-none focus:border-indigo-400 focus:bg-white dark:border-gray-700 dark:bg-gray-700 dark:text-white dark:focus:bg-gray-600"
        />
      </div>

      <div className="flex gap-1 flex-shrink-0">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => onChange(f.value)}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg transition ${
              current === f.value
                ? "text-indigo-600 dark:text-indigo-400"
                : "text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}
