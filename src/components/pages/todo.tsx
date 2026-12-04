"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Check,
  Plus,
  Trash2,
  Pencil,
  X,
  Sparkles,
} from "lucide-react";
import { addTodo, toggleTodo, deleteTodo, updateTodoTitle } from "@/src/app/user/todo/actions";

type Todo = {
  id: string;
  title: string;
  period_type: "monthly" | "weekly";
  period_start: string;
  priority: "low" | "medium" | "high";
  is_completed: boolean;
};

type Props = {
  todos: Todo[];
};

type Tab = "monthly" | "weekly";

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getMonday(date: Date) {
  const result = new Date(date);
  const day = result.getDay();

  result.setDate(result.getDate() - (day === 0 ? 6 : day - 1));
  result.setHours(0, 0, 0, 0);

  return result;
}

function addDays(date: Date, amount: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

export default function TodoPlanner({ todos }: Props) {
  const router = useRouter();

  const [tab, setTab] = useState<Tab>("monthly");
  const [periodDate, setPeriodDate] = useState(() => new Date());

  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<
    "low" | "medium" | "high"
  >("medium");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [error, setError] = useState("");

  const [isPending, startTransition] = useTransition();

  const periodStart =
    tab === "monthly"
      ? dateKey(new Date(
          periodDate.getFullYear(),
          periodDate.getMonth(),
          1
        ))
      : dateKey(getMonday(periodDate));

  const visibleTodos = useMemo(
    () =>
      todos.filter(
        (todo) =>
          todo.period_type === tab &&
          todo.period_start === periodStart
      ),
    [todos, tab, periodStart]
  );

  const completedCount = visibleTodos.filter(
    (todo) => todo.is_completed
  ).length;

  const totalCount = visibleTodos.length;

  const progress = totalCount
    ? Math.round((completedCount / totalCount) * 100)
    : 0;

  const periodLabel =
    tab === "monthly"
      ? periodDate.toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        })
      : `${getMonday(periodDate).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })} – ${addDays(getMonday(periodDate), 6).toLocaleDateString(
          "en-US",
          {
            month: "short",
            day: "numeric",
            year: "numeric",
          }
        )}`;

  function changePeriod(direction: number) {
    setPeriodDate((current) => {
      if (tab === "monthly") {
        return new Date(
          current.getFullYear(),
          current.getMonth() + direction,
          1
        );
      }

      return addDays(current, direction * 7);
    });
  }

  function handleAddTodo(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    startTransition(async () => {
      const result = await addTodo(
        title,
        tab,
        periodStart,
        priority
      );

      if (result.error) {
        setError(result.error);
        return;
      }

      setTitle("");
      setPriority("medium");
      router.refresh();
    });
  }

  function handleToggle(todo: Todo) {
    setError("");

    startTransition(async () => {
      const result = await toggleTodo(
        todo.id,
        !todo.is_completed
      );

      if (result.error) {
        setError(result.error);
        return;
      }

      router.refresh();
    });
  }

  function handleDelete(id: string) {
    setError("");

    startTransition(async () => {
      const result = await deleteTodo(id);

      if (result.error) {
        setError(result.error);
        return;
      }

      router.refresh();
    });
  }

  function handleEdit(id: string) {
    if (!editingTitle.trim()) {
      setError("Task name cannot be empty.");
      return;
    }

    setError("");

    startTransition(async () => {
      const result = await updateTodoTitle(id, editingTitle);

      if (result.error) {
        setError(result.error);
        return;
      }

      setEditingId(null);
      setEditingTitle("");
      router.refresh();
    });
  }

  const priorityStyles = {
    high: "bg-[#F5E4DD] text-[#A66B55]",
    medium: "bg-[#F1E9DE] text-[#92775B]",
    low: "bg-[#EAEDE3] text-[#788064]",
  };

  return (
    <main className="min-h-screen bg-[#F7F4EE] px-5 py-8 text-[#493E35] md:px-10 md:py-10">
      <div className="mx-auto max-w-5xl space-y-8">

        {/* HEADER */}
        <section>
          <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold tracking-[0.25em] text-[#A58B6B]">
            <Sparkles size={15} />
            PLAN YOUR DAYS
          </div>

          <h1 className="font-serif text-3xl font-semibold text-[#514336] md:text-5xl">
            My To-Do Planner <span className="text-[#B69B7D]">♡</span>
          </h1>

          <p className="mt-3 text-sm text-[#9A8D80]">
            Small steps every day create beautiful results.
          </p>
        </section>

        {/* TABS */}
        <section className="grid grid-cols-2 gap-3">
          <button
            onClick={() => setTab("monthly")}
            className={`rounded-2xl border p-5 text-left transition ${
              tab === "monthly"
                ? "border-[#B69B7D] bg-[#EDE2D3] shadow-sm"
                : "border-[#EBE3D9] bg-[#FFFEFC] hover:bg-[#F8F3EC]"
            }`}
          >
            <CalendarDays
              size={23}
              className="mb-3 text-[#92775B]"
            />
            <h2 className="font-serif text-xl font-semibold text-[#514336]">
              Monthly Goals
            </h2>
            <p className="mt-1 text-xs text-[#9A8D80]">
              Your bigger picture
            </p>
          </button>

          <button
            onClick={() => setTab("weekly")}
            className={`rounded-2xl border p-5 text-left transition ${
              tab === "weekly"
                ? "border-[#B69B7D] bg-[#EDE2D3] shadow-sm"
                : "border-[#EBE3D9] bg-[#FFFEFC] hover:bg-[#F8F3EC]"
            }`}
          >
            <CalendarDays
              size={23}
              className="mb-3 text-[#92775B]"
            />
            <h2 className="font-serif text-xl font-semibold text-[#514336]">
              Weekly Tasks
            </h2>
            <p className="mt-1 text-xs text-[#9A8D80]">
              Your next small steps
            </p>
          </button>
        </section>

        {/* TASK CARD */}
        <section className="rounded-[26px] border border-[#EBE3D9] bg-[#FFFEFC] p-5 shadow-[0_5px_25px_rgba(100,75,50,0.04)] md:p-8">

          {/* PERIOD NAVIGATION */}
          <div className="mb-7 flex items-center justify-between gap-3">
            <button
              onClick={() => changePeriod(-1)}
              aria-label="Previous period"
              className="rounded-xl border border-[#EBE3D9] p-2.5 text-[#806B55] hover:bg-[#F7F1E9]"
            >
              <ChevronLeft size={20} />
            </button>

            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A99D91]">
                {tab === "monthly" ? "Your month" : "Your week"}
              </p>
              <h2 className="mt-1 font-serif text-xl font-semibold text-[#514336] md:text-2xl">
                {periodLabel}
              </h2>
            </div>

            <button
              onClick={() => changePeriod(1)}
              aria-label="Next period"
              className="rounded-xl border border-[#EBE3D9] p-2.5 text-[#806B55] hover:bg-[#F7F1E9]"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* PROGRESS */}
          <div className="mb-8 rounded-2xl bg-[#F7F3ED] p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="font-semibold text-[#514336]">
                  {tab === "monthly"
                    ? "Monthly progress"
                    : "Weekly progress"}
                </p>
                <p className="mt-1 text-xs text-[#A29588]">
                  {completedCount} of {totalCount} tasks completed
                </p>
              </div>

              <span className="font-serif text-2xl font-semibold text-[#806B55]">
                {progress}%
              </span>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-[#E7DED2]">
              <div
                className="h-full rounded-full bg-[#A58B6B] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* ADD TASK */}
          <form onSubmit={handleAddTodo} className="mb-7">
            <label className="mb-2 block text-sm font-semibold text-[#514336]">
              Add a {tab === "monthly" ? "monthly goal" : "weekly task"}
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  tab === "monthly"
                    ? "e.g. Complete my portfolio..."
                    : "e.g. Finish homepage design..."
                }
                className="min-w-0 flex-1 rounded-xl border border-[#E9DFD1] bg-[#FFFEFC] px-4 py-3 text-sm text-[#514336] outline-none placeholder:text-[#B5A99C] focus:border-[#B69B7D]"
              />

              <select
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as "low" | "medium" | "high")
                }
                className="rounded-xl border border-[#E9DFD1] bg-[#FFFEFC] px-3 py-3 text-sm text-[#806B55] outline-none focus:border-[#B69B7D]"
              >
                <option value="low">Low priority</option>
                <option value="medium">Medium priority</option>
                <option value="high">High priority</option>
              </select>

              <button
                type="submit"
                disabled={isPending || !title.trim()}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#806B55] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#6D5945] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={17} />
                Add task
              </button>
            </div>
          </form>

          {error && (
            <p role="alert" className="mb-5 rounded-xl bg-[#F8EAE5] p-3 text-sm text-[#A66B55]">
              {error}
            </p>
          )}

          {/* TASK LIST */}
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold text-[#514336]">
                {tab === "monthly" ? "Your monthly goals" : "Your weekly tasks"}
              </h3>

              <span className="text-xs text-[#A99D91]">
                {totalCount} tasks
              </span>
            </div>

            {visibleTodos.length > 0 ? (
              <div className="space-y-3">
                {visibleTodos.map((todo) => (
                  <div
                    key={todo.id}
                    className={`flex items-center gap-3 rounded-2xl border p-4 transition ${
                      todo.is_completed
                        ? "border-[#EDE5DA] bg-[#FAF7F2]"
                        : "border-[#EFE8DF] bg-white"
                    }`}
                  >
                    <button
                      onClick={() => handleToggle(todo)}
                      disabled={isPending}
                      aria-label={
                        todo.is_completed
                          ? "Mark task incomplete"
                          : "Mark task complete"
                      }
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition ${
                        todo.is_completed
                          ? "border-[#987C5D] bg-[#987C5D] text-white"
                          : "border-[#D9CABB] text-transparent hover:border-[#987C5D]"
                      }`}
                    >
                      <Check size={15} />
                    </button>

                    <div className="min-w-0 flex-1">
                      {editingId === todo.id ? (
                        <div className="flex flex-wrap gap-2">
                          <input
                            autoFocus
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleEdit(todo.id);
                              if (e.key === "Escape") setEditingId(null);
                            }}
                            className="min-w-0 flex-1 rounded-lg border border-[#E9DFD1] px-3 py-2 text-sm outline-none focus:border-[#B69B7D]"
                          />
                          <button
                            onClick={() => handleEdit(todo.id)}
                            disabled={isPending}
                            className="rounded-lg bg-[#806B55] p-2 text-white"
                            aria-label="Save task"
                          >
                            <Check size={16} />
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="rounded-lg bg-[#F1E9DE] p-2 text-[#806B55]"
                            aria-label="Cancel editing"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <>
                          <p
                            className={`break-words text-sm font-semibold ${
                              todo.is_completed
                                ? "text-[#A99D91] line-through"
                                : "text-[#514336]"
                            }`}
                          >
                            {todo.title}
                          </p>

                          <span
                            className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${
                              priorityStyles[todo.priority]
                            }`}
                          >
                            {todo.priority} priority
                          </span>
                        </>
                      )}
                    </div>

                    {editingId !== todo.id && (
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingId(todo.id);
                            setEditingTitle(todo.title);
                            setError("");
                          }}
                          aria-label="Edit task"
                          className="rounded-lg p-2 text-[#A58B6B] transition hover:bg-[#F1E9DE]"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(todo.id)}
                          disabled={isPending}
                          aria-label="Delete task"
                          className="rounded-lg p-2 text-[#B28A7A] transition hover:bg-[#F8EAE5]"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#D9CABB] bg-[#FBF8F3] px-5 py-12 text-center">
                <div className="text-4xl">
                  {tab === "monthly" ? "🌷" : "☕"}
                </div>

                <h3 className="mt-4 font-serif text-xl font-semibold text-[#514336]">
                  Nothing planned yet
                </h3>

                <p className="mt-2 text-sm text-[#A29588]">
                  Add your first {tab === "monthly" ? "monthly goal" : "weekly task"} and make it happen.
                </p>
              </div>
            )}
          </div>

          {isPending && (
            <p className="mt-4 text-center text-xs text-[#A29588]">
              Saving your changes...
            </p>
          )}
        </section>
      </div>
    </main>
  );
}