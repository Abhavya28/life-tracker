
"use client";

import { useState, useTransition } from "react";
import {
  Plus,
  Sparkles,
  Clock3,
  Trash2,
  Pause,
  Play,
  X,
  Flower2,
  CheckCircle2,
} from "lucide-react";
import {
  createHabit,
  toggleHabit,
  deleteHabit,
} from "./actions";

type Habit = {
  id: string;
  name: string;
  emoji: string | null;
  preferred_time: string | null;
  color: string | null;
  is_active: boolean;
};

const colors = [
  "#EDE2D3",
  "#F3DFDC",
  "#E3E9DC",
  "#E5E1F0",
  "#F4EACF",
  "#DDE9E9",
];

const emojis = ["✨", "🌸", "📖", "🧘🏻‍♀️", "💻", "☀️", "💧", "🏃🏻‍♀️", "📝", "🧘"];

export default function HabitsManager({
  initialHabits,
}: {
  initialHabits: Habit[];
}) {
  const [habits, setHabits] = useState(initialHabits);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("all");
  const [selectedEmoji, setSelectedEmoji] = useState("✨");
  const [selectedColor, setSelectedColor] = useState(colors[0]);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const activeCount = habits.filter((habit) => habit.is_active).length;
  const pausedCount = habits.length - activeCount;

  const filteredHabits = habits.filter((habit) => {
    if (filter === "active") return habit.is_active;
    if (filter === "paused") return !habit.is_active;
    return true;
  });

  function handleCreate(formData: FormData) {
    formData.set("emoji", selectedEmoji);
    formData.set("color", selectedColor);
    setError("");

    startTransition(async () => {
      const result = await createHabit(formData);

      if (result?.error) {
        setError(result.error);
        return;
      }

      window.location.reload();
    });
  }

  function handleToggle(habit: Habit) {
    setError("");

    startTransition(async () => {
      const result = await toggleHabit(habit.id, !habit.is_active);

      if (result?.error) {
        setError(result.error);
        return;
      }

      setHabits((current) =>
        current.map((item) =>
          item.id === habit.id
            ? { ...item, is_active: !item.is_active }
            : item
        )
      );
    });
  }

  function handleDelete(habitId: string) {
    if (!window.confirm("Are you sure you want to delete this habit?")) {
      return;
    }

    setError("");

    startTransition(async () => {
      const result = await deleteHabit(habitId);

      if (result?.error) {
        setError(result.error);
        return;
      }

      setHabits((current) =>
        current.filter((habit) => habit.id !== habitId)
      );
    });
  }

  return (
    <div className="space-y-8">

      {/* INTRO */}
      <section className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold tracking-[0.25em] text-[#A58B6B]">
            <Sparkles size={15} />
            YOUR DAILY RITUALS
          </div>

          <h1 className="font-serif text-4xl font-semibold text-[#514336] md:text-5xl">
            My habits <span className="text-[#B69B7D]">♡</span>
          </h1>

          <p className="mt-3 text-sm text-[#9A8D80]">
            Small habits, beautiful changes, a better you.
          </p>
        </div>

        <button
          onClick={() => {
            setShowForm(!showForm);
            setError("");
          }}
          className="flex items-center gap-2 rounded-2xl bg-[#806B55] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#806B55]/15 transition hover:-translate-y-1 hover:bg-[#6D5945]"
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? "Close" : "Create a habit"}
        </button>
      </section>

      {/* SUMMARY CARDS */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total habits",
            value: habits.length,
            emoji: "🌷",
          },
          {
            label: "Active habits",
            value: activeCount,
            emoji: "🌱",
          },
          {
            label: "Paused habits",
            value: pausedCount,
            emoji: "☁️",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-[23px] border border-[#EBE3D9] bg-[#FFFEFC] p-5 shadow-[0_5px_25px_rgba(100,75,50,0.04)]"
          >
            <div>
              <p className="text-sm text-[#9A8D80]">{item.label}</p>
              <p className="mt-2 text-3xl font-semibold text-[#514336]">
                {item.value}
              </p>
            </div>
            <span className="text-3xl">{item.emoji}</span>
          </div>
        ))}
      </section>

      {/* CREATE HABIT FORM */}
      {showForm && (
        <section className="rounded-[26px] border border-[#E8DED2] bg-[#FFFEFC] p-6 shadow-[0_5px_25px_rgba(100,75,50,0.05)] md:p-8">
          <div className="mb-6">
            <p className="font-serif text-2xl font-semibold text-[#514336]">
              A new little promise ✿
            </p>
            <p className="mt-2 text-sm text-[#9A8D80]">
              What would you like to make a part of your routine?
            </p>
          </div>

          <form action={handleCreate} className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#766451]">
                Habit name
              </label>
              <input
                name="name"
                required
                maxLength={80}
                placeholder="e.g. Read 10 pages"
                className="w-full rounded-2xl border border-[#E8DED2] bg-[#FAF7F2] px-4 py-3 text-sm text-[#514336] outline-none transition placeholder:text-[#B5A99C] focus:border-[#B69B7D]"
              />
            </div>

            <div>
              <label className="mb-3 block text-sm font-semibold text-[#766451]">
                Choose an emoji
              </label>
              <div className="flex flex-wrap gap-2">
                {emojis.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setSelectedEmoji(emoji)}
                    className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl transition ${selectedEmoji === emoji
                        ? "border-2 border-[#A58B6B] bg-[#F1E9DE]"
                        : "border border-[#EBE3D9] bg-[#FAF7F2] hover:bg-[#F1E9DE]"
                      }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#766451]">
                  Preferred time
                </label>
                <select
                  name="preferred_time"
                  className="w-full rounded-2xl border border-[#E8DED2] bg-[#FAF7F2] px-4 py-3 text-sm text-[#514336] outline-none focus:border-[#B69B7D]"
                >
                  <option>Anytime</option>
                  <option>Morning</option>
                  <option>Afternoon</option>
                  <option>Evening</option>
                  <option>Before bed</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#766451]">
                  Choose a color
                </label>
                <div className="flex h-12 items-center gap-3 rounded-2xl border border-[#E8DED2] bg-[#FAF7F2] px-3">
                  {colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={`Choose ${color}`}
                      onClick={() => setSelectedColor(color)}
                      className={`h-7 w-7 rounded-full transition ${selectedColor === color
                          ? "ring-2 ring-[#806B55] ring-offset-2"
                          : ""
                        }`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="rounded-2xl bg-[#806B55] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#6D5945] disabled:opacity-60"
            >
              {isPending ? "Saving..." : "Save my habit ✨"}
            </button>
          </form>
        </section>
      )}

      {/* HABIT LIST */}
      <section className="rounded-[26px] border border-[#EBE3D9] bg-[#FFFEFC] p-6 shadow-[0_5px_25px_rgba(100,75,50,0.04)] md:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Flower2 size={20} className="text-[#B69B7D]" />
              <h2 className="font-serif text-2xl font-semibold text-[#514336]">
                Your little rituals
              </h2>
            </div>
            <p className="mt-2 text-sm text-[#A29588]">
              Every small step counts.
            </p>
          </div>

          <div className="flex rounded-xl bg-[#F4EFE8] p-1">
            {["all", "active", "paused"].map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition ${filter === item
                    ? "bg-white text-[#806B55] shadow-sm"
                    : "text-[#A29588] hover:text-[#806B55]"
                  }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {error && !showForm && (
          <p className="mb-4 text-sm text-red-600">{error}</p>
        )}

        {filteredHabits.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#DED3C4] bg-[#FAF7F2] px-5 py-12 text-center">
            <span className="text-4xl">🌷</span>
            <h3 className="mt-4 font-serif text-xl font-semibold text-[#514336]">
              {habits.length === 0
                ? "Your journey starts here"
                : "Nothing here just yet"}
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#A29588]">
              {habits.length === 0
                ? "Create your first habit and start building a routine that feels good."
                : "Try another filter to see your habits."}
            </p>
            {habits.length === 0 && (
              <button
                onClick={() => setShowForm(true)}
                className="mt-5 rounded-xl bg-[#806B55] px-5 py-3 text-sm font-semibold text-white"
              >
                <Plus size={16} className="mr-2 inline" />
                Create my first habit
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredHabits.map((habit) => (
              <div
                key={habit.id}
                className={`flex flex-wrap items-center gap-4 rounded-2xl border p-4 transition ${habit.is_active
                    ? "border-[#EBE3D9] bg-[#FAF7F2]"
                    : "border-[#EFE8DF] bg-white opacity-70"
                  }`}
              >
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl"
                  style={{ backgroundColor: habit.color || "#EDE2D3" }}
                >
                  {habit.emoji || "✨"}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-[#514336]">
                    {habit.name}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#A29588]">
                    <Clock3 size={13} />
                    {habit.preferred_time || "Anytime"}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider ${habit.is_active
                      ? "bg-[#E9EFE4] text-[#78866B]"
                      : "bg-[#F0EBE4] text-[#9A8D80]"
                    }`}
                >
                  {habit.is_active ? "Active" : "Paused"}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggle(habit)}
                    disabled={isPending}
                    title={habit.is_active ? "Pause habit" : "Activate habit"}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8DED2] bg-white text-[#92775B] transition hover:bg-[#F1E9DE] disabled:opacity-50"
                  >
                    {habit.is_active ? (
                      <Pause size={16} />
                    ) : (
                      <Play size={16} />
                    )}
                  </button>

                  <button
                    onClick={() => handleDelete(habit.id)}
                    disabled={isPending}
                    title="Delete habit"
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8DED2] bg-white text-[#B28A7D] transition hover:bg-[#F8EDEA] disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 flex items-center gap-2 rounded-2xl bg-[#F3EDE4] p-4 text-xs leading-5 text-[#92775B]">
          <CheckCircle2 size={17} className="shrink-0" />
          Pausing a habit keeps it saved. You can activate it again anytime.
        </div>
      </section>

      <p className="text-center font-serif text-sm italic text-[#A58B6B]">
        You don't have to be perfect. Just keep showing up. ♡
      </p>
    </div>
  );
}
