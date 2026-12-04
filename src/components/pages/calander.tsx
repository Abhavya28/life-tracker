"use client";

import { useMemo, useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Sparkles,
  Plus,
  X,
  Pencil,
  Trash2,
  Clock,
  Cake,
  BriefcaseBusiness,
  Heart,
  Target,
  Bell,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Habit = {
  id: string;
  name: string;
  emoji: string | null;
  color: string | null;
};

type CalendarLog = {
  id: string;
  completed_on: string;
  habit_id: string;
  habits: Habit | Habit[] | null;
};

type EventCategory =
  | "Personal"
  | "Birthday"
  | "Work"
  | "Goals"
  | "Reminder"
  | "Important";

type RepeatType = "none" | "daily" | "weekly" | "monthly" | "yearly";

export type CalendarEvent = {
  id: string;
  title: string;
  date: string;
  time: string;
  category: EventCategory;
  description: string;
  repeat: RepeatType;
};

type Props = {
  logs: CalendarLog[];
  events?: CalendarEvent[];
  onSaveEvent?: (event: CalendarEvent) => void;
  onDeleteEvent?: (id: string) => void;
};

const categories: {
  name: EventCategory;
  color: string;
  background: string;
  icon: typeof Heart;
}[] = [
    {
      name: "Personal",
      color: "#D66C91",
      background: "#FCEAF0",
      icon: Heart,
    },
    {
      name: "Birthday",
      color: "#C47D54",
      background: "#FBEBDD",
      icon: Cake,
    },
    {
      name: "Work",
      color: "#7770B5",
      background: "#EEECFA",
      icon: BriefcaseBusiness,
    },
    {
      name: "Goals",
      color: "#8C70A9",
      background: "#F1EAF7",
      icon: Target,
    },
    {
      name: "Reminder",
      color: "#608DAF",
      background: "#EAF3F9",
      icon: Bell,
    },
    {
      name: "Important",
      color: "#C76B69",
      background: "#FBEDEC",
      icon: Sparkles,
    },
  ];

function getDateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getTodayKey() {
  const now = new Date();

  return getDateKey(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );
}

function getHabit(log: CalendarLog): Habit | null {
  if (Array.isArray(log.habits)) {
    return log.habits[0] ?? null;
  }

  return log.habits;
}

function getCategory(category: EventCategory) {
  return categories.find((item) => item.name === category) ?? categories[0];
}

// Checks whether a recurring event occurs on a particular date.
function eventOccursOn(event: CalendarEvent, dateKey: string) {
  if (event.repeat === "none") {
    return event.date === dateKey;
  }

  const start = new Date(`${event.date}T12:00:00`);
  const current = new Date(`${dateKey}T12:00:00`);

  if (current < start) return false;

  switch (event.repeat) {
    case "daily":
      return true;

    case "weekly":
      return start.getDay() === current.getDay();

    case "monthly":
      return start.getDate() === current.getDate();

    case "yearly":
      return (
        start.getDate() === current.getDate() &&
        start.getMonth() === current.getMonth()
      );

    default:
      return false;
  }
}

const emptyForm = {
  title: "",
  date: getTodayKey(),
  time: "",
  category: "Personal" as EventCategory,
  description: "",
  repeat: "none" as RepeatType,
};

const EMPTY_EVENTS: CalendarEvent[] = [];

export default function CalendarView({
  logs,
  events: initialEvents = EMPTY_EVENTS,
  onSaveEvent,
  onDeleteEvent,
}: Props) {
  const [month, setMonth] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(getTodayKey);

  // Local event state. Connect onSaveEvent/onDeleteEvent to Supabase
  // in the parent component to make events persist after refresh.
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] =
    useState<CalendarEvent | null>(null);

  const [form, setForm] = useState(emptyForm);

  const supabase = createClient();

  const year = month.getFullYear();
  const monthIndex = month.getMonth();

  const todayKey = getTodayKey();

  const firstDay = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const offset = (firstDay + 6) % 7;

  const logsByDate = useMemo(() => {
    const grouped: Record<string, CalendarLog[]> = {};

    logs.forEach((log) => {
      if (!grouped[log.completed_on]) {
        grouped[log.completed_on] = [];
      }

      grouped[log.completed_on].push(log);
    });

    return grouped;
  }, [logs]);

  const selectedLogs = logsByDate[selectedDate] ?? [];

  const selectedEvents = events.filter((event) =>
    eventOccursOn(event, selectedDate)
  );

  const changeMonth = (direction: number) => {
    setMonth(new Date(year, monthIndex + direction, 1));
  };

  const openAddModal = () => {
    setEditingEvent(null);
    setForm({
      ...emptyForm,
      date: selectedDate,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (event: CalendarEvent) => {
    setEditingEvent(event);
    setForm({
      title: event.title,
      date: event.date,
      time: event.time,
      category: event.category,
      description: event.description,
      repeat: event.repeat,
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingEvent(null);
  };

  const handleSaveEvent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      alert("Please login first.");
      return;
    }

    const event: CalendarEvent = {
      id: editingEvent?.id ?? `event-${Date.now()}`,
      ...form,
    };

    const { error } = await supabase
      .from("calendar_events")
      .upsert(
        {
          ...event,
          user_id: user.id,
        },
        { onConflict: "id" }
      );

    if (error) {
      console.error("Save event error:", error);
      alert(error.message);
      return;
    }

    setEvents((previous) =>
      editingEvent
        ? previous.map((item) => item.id === event.id ? event : item)
        : [...previous, event]
    );

    setSelectedDate(form.date);

    const [eventYear, eventMonth] = form.date.split("-").map(Number);
    setMonth(new Date(eventYear, eventMonth - 1, 1));

    closeModal();
  };

  const handleDeleteEvent = async (id: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase
      .from("calendar_events")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      console.error("Delete event error:", error);
      alert(error.message);
      return;
    }

    setEvents((previous) =>
      previous.filter((event) => event.id !== id)
    );
  };

  const selectedDateLabel = (() => {
    const [y, m, d] = selectedDate.split("-").map(Number);

    return new Date(y, m - 1, d).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  })();

  const upcomingEvents = events
    .filter((event) => event.date >= todayKey)
    .sort((a, b) => {
      const first = `${a.date} ${a.time}`;
      const second = `${b.date} ${b.time}`;
      return first.localeCompare(second);
    })
    .slice(0, 4);

  return (
    <main className="min-h-screen bg-[#F7F4EE] px-5 py-8 text-[#493E35] md:px-10 md:py-10">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* HEADER */}
        <section>
          <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold tracking-[0.25em] text-[#A58B6B]">
            <Sparkles size={15} />
            YOUR LITTLE LIFE PLANNER
          </div>

          <h1 className="font-serif text-3xl font-semibold text-[#514336] md:text-5xl">
            Your Calendar <span className="text-[#B69B7D]">♡</span>
          </h1>

          <p className="mt-3 text-sm text-[#9A8D80]">
            Organise your days, remember special moments and celebrate
            every little achievement.
          </p>
        </section>

        {/* UPCOMING EVENTS */}
        <section className="rounded-[26px] border border-[#EBE3D9] bg-[#FFFEFC] p-5 shadow-sm md:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-[#A58B6B]">
                <Sparkles size={16} />
                <span className="text-[11px] font-semibold tracking-wider">
                  DON'T FORGET
                </span>
              </div>

              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#514336]">
                Upcoming events
              </h2>
            </div>

            <button
              onClick={openAddModal}
              className="flex items-center gap-2 rounded-xl bg-[#806B55] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#6D5945]"
            >
              <Plus size={17} />
              Add event
            </button>
          </div>

          {upcomingEvents.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {upcomingEvents.map((event) => {
                const style = getCategory(event.category);
                const Icon = style.icon;

                return (
                  <button
                    key={event.id}
                    onClick={() => {
                      setSelectedDate(event.date);
                      openEditModal(event);
                    }}
                    className="rounded-2xl border border-[#EFE8DF] p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md"
                    style={{ backgroundColor: style.background }}
                  >
                    <div className="flex items-center justify-between">
                      <Icon size={19} style={{ color: style.color }} />
                      <span className="text-[10px] font-semibold text-[#A29588]">
                        {event.repeat !== "none" ? "REPEATS" : "UPCOMING"}
                      </span>
                    </div>

                    <p className="mt-4 truncate font-semibold text-[#514336]">
                      {event.title}
                    </p>

                    <p className="mt-1 text-xs text-[#9A8D80]">
                      {new Date(
                        `${event.date}T12:00:00`
                      ).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                      {event.time ? ` · ${event.time}` : ""}
                    </p>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#D9CABB] bg-[#FBF8F3] p-7 text-center">
              <div className="text-3xl">🌷</div>
              <p className="mt-2 text-sm text-[#9A8D80]">
                No upcoming events. Add your first special date!
              </p>
            </div>
          )}
        </section>

        {/* CALENDAR */}
        <section className="rounded-[26px] border border-[#EBE3D9] bg-[#FFFEFC] p-5 shadow-[0_5px_25px_rgba(100,75,50,0.04)] md:p-8">

          <div className="mb-8 flex items-center justify-between">
            <button
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="rounded-xl border border-[#EBE3D9] p-2.5 text-[#806B55] transition hover:bg-[#F7F1E9]"
            >
              <ChevronLeft size={20} />
            </button>

            <div className="text-center">
              <h2 className="font-serif text-xl font-semibold text-[#514336] md:text-2xl">
                {month.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </h2>

              <button
                onClick={() => {
                  setMonth(new Date());
                  setSelectedDate(todayKey);
                }}
                className="mt-1 text-xs font-medium text-[#A58B6B] hover:underline"
              >
                Go to today
              </button>
            </div>

            <button
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="rounded-xl border border-[#EBE3D9] p-2.5 text-[#806B55] transition hover:bg-[#F7F1E9]"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* WEEK DAYS */}
          <div className="grid grid-cols-7 gap-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
              (day) => (
                <div
                  key={day}
                  className="py-3 text-center text-xs font-semibold text-[#A99D91]"
                >
                  {day}
                </div>
              )
            )}

            {/* EMPTY DAYS */}
            {Array.from({ length: offset }).map((_, index) => (
              <div key={`empty-${index}`} />
            ))}

            {/* MONTH DATES */}
            {Array.from({ length: daysInMonth }).map((_, index) => {
              const day = index + 1;
              const dateKey = getDateKey(year, monthIndex, day);

              const dayLogs = logsByDate[dateKey] ?? [];
              const dayEvents = events.filter((event) =>
                eventOccursOn(event, dateKey)
              );

              const isToday = dateKey === todayKey;
              const isSelected = dateKey === selectedDate;

              return (
                <button
                  key={dateKey}
                  onClick={() => setSelectedDate(dateKey)}
                  aria-label={`${dateKey}, ${dayLogs.length} completed habits, ${dayEvents.length} events`}
                  className={`relative flex min-h-[68px] aspect-square min-w-0 flex-col items-center justify-start gap-1 overflow-hidden rounded-xl border p-1.5 transition duration-200 sm:min-h-[100px] sm:rounded-2xl sm:p-2 ${isSelected
                    ? "border-[#806B55] bg-[#EDE2D3] ring-2 ring-[#B69B7D]/30"
                    : isToday
                      ? "border-[#B69B7D] bg-[#F7F1E9]"
                      : "border-transparent bg-[#FAF8F4] hover:border-[#E4D7C7] hover:bg-[#F4EDE3]"
                    }`}
                >
                  <span
                    className={`text-xs font-semibold sm:text-sm ${isSelected || isToday
                      ? "text-[#6D5945]"
                      : "text-[#716355]"
                      }`}
                  >
                    {day}
                  </span>

                  {/* EVENT INDICATORS */}
                  <div className="flex max-w-full flex-col items-center gap-1">
                    {dayEvents.slice(0, 2).map((event) => {
                      const style = getCategory(event.category);

                      return (
                        <div
                          key={event.id}
                          className="flex max-w-full items-center gap-1"
                        >
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full sm:h-2 sm:w-2"
                            style={{ backgroundColor: style.color }}
                          />

                          <span className="max-w-full truncate text-[8px] text-[#806B55] sm:text-[10px]">
                            {event.title}
                          </span>
                        </div>
                      );
                    })}

                    {dayEvents.length > 2 && (
                      <span className="text-[8px] text-[#806B55]">
                        +{dayEvents.length - 2} more
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

        </section>

        {/* SELECTED DATE DETAILS */}
        <section className="rounded-[26px] border border-[#EBE3D9] bg-[#FFFEFC] p-6 shadow-sm md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-[#A58B6B]">
                <CalendarDays size={17} />
                <span className="text-xs font-semibold tracking-wider">
                  YOUR DAILY PLAN
                </span>
              </div>

              <h2 className="mt-2 font-serif text-xl font-semibold text-[#514336]">
                {selectedDateLabel}
              </h2>
            </div>

            <button
              onClick={openAddModal}
              className="flex items-center gap-2 rounded-xl bg-[#F1E9DE] px-4 py-2.5 text-sm font-semibold text-[#806B55] transition hover:bg-[#E9DDCF]"
            >
              <Plus size={16} />
              Add event
            </button>
          </div>

          {/* EVENTS */}
          <div className="mt-7">
            <h3 className="mb-3 font-serif text-lg font-semibold text-[#514336]">
              Special dates & events
            </h3>

            {selectedEvents.length > 0 ? (
              <div className="space-y-3">
                {selectedEvents.map((event) => {
                  const style = getCategory(event.category);
                  const Icon = style.icon;

                  return (
                    <div
                      key={event.id}
                      className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#EFE8DF] p-4"
                      style={{ backgroundColor: style.background }}
                    >
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: "#FFFFFFA8",
                          color: style.color,
                        }}
                      >
                        <Icon size={20} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#514336]">
                          {event.title}
                        </p>

                        <p className="mt-1 text-xs text-[#9A8D80]">
                          {event.category}
                          {event.time ? ` · ${event.time}` : ""}
                          {event.repeat !== "none"
                            ? ` · Repeats ${event.repeat}`
                            : ""}
                        </p>

                        {event.description && (
                          <p className="mt-2 text-sm text-[#8E8175]">
                            {event.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(event)}
                          aria-label="Edit event"
                          className="rounded-lg p-2 text-[#806B55] hover:bg-white/70"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDeleteEvent(event.id)}
                          aria-label="Delete event"
                          className="rounded-lg p-2 text-[#C76B69] hover:bg-white/70"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#D9CABB] bg-[#FBF8F3] px-5 py-6 text-center">
                <div className="text-2xl">🌸</div>
                <p className="mt-2 text-sm text-[#A29588]">
                  No events planned for this day.
                </p>
              </div>
            )}
          </div>

          {/* COMPLETED HABITS */}
          <div className="mt-8 border-t border-[#F0E9E0] pt-7">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-[#514336]">
                Completed habits
              </h3>

              <span className="rounded-xl bg-[#F1E9DE] px-3 py-1.5 text-xs font-semibold text-[#806B55]">
                {selectedLogs.length} completed
              </span>
            </div>

            {selectedLogs.length > 0 ? (
              <div className="space-y-3">
                {selectedLogs.map((log) => {
                  const habit = getHabit(log);
                  if (!habit) return null;

                  return (
                    <div
                      key={log.id}
                      className="flex items-center gap-4 rounded-2xl border border-[#EFE8DF] bg-[#FAF8F4] p-4"
                    >
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl"
                        style={{
                          backgroundColor: habit.color || "#F1E9DE",
                        }}
                      >
                        {habit.emoji || "✨"}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-[#514336]">
                          {habit.name}
                        </p>
                        <p className="mt-1 text-xs text-[#A99D91]">
                          Completed successfully
                        </p>
                      </div>

                      <span className="text-sm font-semibold text-[#987C5D]">
                        ✓
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#D9CABB] bg-[#FBF8F3] px-5 py-7 text-center">
                <div className="text-3xl">🌷</div>
                <h3 className="mt-3 font-serif text-lg font-semibold text-[#514336]">
                  No habits completed yet
                </h3>
                <p className="mt-2 text-sm text-[#A29588]">
                  Every day is a new opportunity to show up for yourself.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* ADD / EDIT EVENT MODAL */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#493E35]/35 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="my-auto w-full max-w-lg rounded-[28px] border border-[#EBE3D9] bg-[#FFFEFC] p-6 shadow-2xl md:p-8">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#A58B6B]">
                  <Sparkles size={15} />
                  MAKE A LITTLE PLAN
                </div>

                <h2 className="mt-2 font-serif text-2xl font-semibold text-[#514336]">
                  {editingEvent ? "Edit event" : "Add an event"} ♡
                </h2>

                <p className="mt-1 text-sm text-[#A29588]">
                  Don't let important moments slip away.
                </p>
              </div>

              <button
                onClick={closeModal}
                aria-label="Close modal"
                className="rounded-xl p-2 text-[#806B55] hover:bg-[#F7F1E9]"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="space-y-5">
              {/* TITLE */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#716355]">
                  Event name *
                </label>

                <input
                  required
                  maxLength={100}
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="e.g. Mom's birthday 🎂"
                  className="w-full rounded-xl border border-[#E9DFD3] bg-[#FAF8F4] px-4 py-3 text-sm text-[#514336] outline-none transition placeholder:text-[#B5A99C] focus:border-[#B69B7D]"
                />
              </div>

              {/* DATE + TIME */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#716355]">
                    Date *
                  </label>

                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm({ ...form, date: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E9DFD3] bg-[#FAF8F4] px-3 py-3 text-sm text-[#514336] outline-none focus:border-[#B69B7D]"
                  />
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#716355]">
                    <Clock size={14} />
                    Time (optional)
                  </label>

                  <input
                    type="time"
                    value={form.time}
                    onChange={(e) =>
                      setForm({ ...form, time: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E9DFD3] bg-[#FAF8F4] px-3 py-3 text-sm text-[#514336] outline-none focus:border-[#B69B7D]"
                  />
                </div>
              </div>

              {/* CATEGORY */}
              <div>
                <label className="mb-3 block text-sm font-semibold text-[#716355]">
                  Choose a category
                </label>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {categories.map((category) => {
                    const Icon = category.icon;
                    const active = form.category === category.name;

                    return (
                      <button
                        type="button"
                        key={category.name}
                        onClick={() =>
                          setForm({
                            ...form,
                            category: category.name,
                          })
                        }
                        className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold transition ${active
                          ? "border-[#B69B7D] ring-1 ring-[#B69B7D]"
                          : "border-[#EFE8DF]"
                          }`}
                        style={{
                          backgroundColor: category.background,
                          color: category.color,
                        }}
                      >
                        <Icon size={16} />
                        {category.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* REPEAT */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#716355]">
                  Repeat event
                </label>

                <select
                  value={form.repeat}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      repeat: e.target.value as RepeatType,
                    })
                  }
                  className="w-full rounded-xl border border-[#E9DFD3] bg-[#FAF8F4] px-4 py-3 text-sm text-[#514336] outline-none focus:border-[#B69B7D]"
                >
                  <option value="none">Does not repeat</option>
                  <option value="daily">Every day</option>
                  <option value="weekly">Every week</option>
                  <option value="monthly">Every month</option>
                  <option value="yearly">Every year</option>
                </select>

                <p className="mt-2 text-xs text-[#A99D91]">
                  Perfect for birthdays, anniversaries and regular reminders.
                </p>
              </div>

              {/* DESCRIPTION */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#716355]">
                  Notes (optional)
                </label>

                <textarea
                  rows={3}
                  maxLength={500}
                  value={form.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value,
                    })
                  }
                  placeholder="Add some details..."
                  className="w-full resize-none rounded-xl border border-[#E9DFD3] bg-[#FAF8F4] px-4 py-3 text-sm text-[#514336] outline-none placeholder:text-[#B5A99C] focus:border-[#B69B7D]"
                />
              </div>

              {/* ACTIONS */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 rounded-xl border border-[#E9DFD3] px-4 py-3 text-sm font-semibold text-[#806B55] transition hover:bg-[#F7F1E9]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#806B55] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#6D5945]"
                >
                  {editingEvent ? "Save changes" : "Create event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
