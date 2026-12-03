import { redirect } from "next/navigation";
import {
  Flame,
  CheckCircle2,
  Target,
  TrendingUp,
  Plus,
  Sparkles,
  Coffee,
  Sun,
  Moon,
  ArrowRight,
  Clock3,
  Heart,
} from "lucide-react";
import { createClient } from "@/lib/supbase/server";

function getDateKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function addDays(dateKey: string, amount: number) {
  const date = new Date(`${dateKey}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export default async function Dashboard() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const username =
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "there";

  // Get today's date in India
  const today = getDateKey(new Date());
  const firstOfMonth = `${today.slice(0, 7)}-01`;
  const oneYearAgo = addDays(today, -365);

  // Fetch the user's active habits
  const { data: habits, error: habitsError } = await supabase
    .from("habits")
    .select("id, name, emoji, preferred_time, color")
    .eq("user_id", user.id)
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (habitsError) {
    console.error("Error fetching habits:", habitsError.message);
    throw new Error("Could not load your habits.");
  }

  // Fetch the user's habit completion history
  const { data: logs, error: logsError } = await supabase
    .from("habit_logs")
    .select("id, habit_id, completed_on")
    .eq("user_id", user.id)
    .gte("completed_on", oneYearAgo)
    .lte("completed_on", today);

  if (logsError) {
    console.error("Error fetching habit logs:", logsError.message);
    throw new Error("Could not load your habit progress.");
  }

  const safeHabits = habits ?? [];
  const safeLogs = logs ?? [];

  const totalHabits = safeHabits.length;

  // Get today's completed habits
  const todayLogs = safeLogs.filter(
    (log) => log.completed_on === today
  );

  const completedHabitIds = new Set(
    todayLogs.map((log) => log.habit_id)
  );

  const completedHabits = completedHabitIds.size;

  const progress = totalHabits
    ? Math.round((completedHabits / totalHabits) * 100)
    : 0;

  // Monthly completed habit records
  const monthlyCompleted = safeLogs.filter(
    (log) => log.completed_on >= firstOfMonth
  ).length;

  // Calculate the average completion percentage over the last 7 days
  const weeklyDates = Array.from({ length: 7 }, (_, index) =>
    addDays(today, index - 6)
  );

  const weeklyAverage = totalHabits
    ? Math.round(
        weeklyDates.reduce((total, date) => {
          const completed = safeLogs.filter(
            (log) => log.completed_on === date
          ).length;

          return total + Math.min(completed / totalHabits, 1);
        }, 0) / 7 * 100
      )
    : 0;

  // Current streak: consecutive days with at least one completed habit.
  const loggedDates = new Set(
    safeLogs.map((log) => log.completed_on)
  );

  let streak = 0;

  // If nothing has been completed today, allow yesterday's streak to continue.
  let streakDate = loggedDates.has(today)
    ? today
    : addDays(today, -1);

  while (loggedDates.has(streakDate)) {
    streak++;
    streakDate = addDays(streakDate, -1);
  }

  const date = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Kolkata",
  });

  const stats = [
    {
      title: "Daily progress",
      value: `${progress}%`,
      description: `${completedHabits} of ${totalHabits} completed`,
      icon: Target,
    },
    {
      title: "Current streak",
      value: `${streak} days`,
      description: "Keep showing up for yourself",
      icon: Flame,
    },
    {
      title: "Habits completed",
      value: `${monthlyCompleted}`,
      description: "This month",
      icon: CheckCircle2,
    },
    {
      title: "Weekly average",
      value: `${weeklyAverage}%`,
      description: "Your last 7 days",
      icon: TrendingUp,
    },
  ];

  return (
    <main className="min-h-screen bg-[#F7F4EE] px-5 py-8 text-[#493E35] md:px-10 md:py-10">
      <div className="mx-auto max-w-7xl space-y-9">

        {/* HEADER */}
        <section className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold tracking-[0.25em] text-[#A58B6B]">
              <Sparkles size={15} />
              YOUR PERSONAL SPACE
            </div>

            <h1 className="text-3xl font-semibold tracking-tight text-[#493E35] md:text-5xl">
              Hey, {username}! <span className="text-[#B69B7D]">♡</span>
            </h1>

            <p className="mt-3 text-sm text-[#9A8D80]">
              {date} · A fresh day, a fresh start.
            </p>
          </div>

          <a
            href="/user/habits"
            className="flex items-center gap-2 rounded-2xl bg-[#806B55] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-1 hover:bg-[#6D5945]"
          >
            <Plus size={18} />
            Add a habit
          </a>
        </section>

        {/* HERO BANNER */}
        <section className="relative overflow-hidden rounded-[28px] border border-[#E9DFD1] bg-gradient-to-r from-[#EDE2D3] via-[#F2EAE0] to-[#F8EEE7] p-7 md:p-10">
          <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-white/50 blur-3xl" />

          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#DFCFBB] bg-white/60 px-4 py-2 text-xs font-semibold text-[#92775B]">
              <Heart size={14} />
              A LITTLE REMINDER
            </span>

            <h2 className="mt-6 font-serif text-3xl leading-tight text-[#514336] md:text-5xl">
              Become the woman
              <br />
              you always dreamed of.
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-7 text-[#8E7D6B] md:text-base">
              Build discipline, chase your dreams, take care of yourself
              and create a life that feels as beautiful as you imagined.
            </p>

            <div className="mt-7 flex items-center gap-3 text-sm font-semibold text-[#92775B]">
              <span className="h-px w-9 bg-[#B69B7D]" />
              One day at a time. One step at a time.
            </div>
          </div>

          <div className="pointer-events-none absolute -right-2 bottom-0 hidden text-[170px] opacity-40 md:block">
            🌷
          </div>
        </section>

        {/* STATISTICS */}
        <section>
          <div className="mb-5">
            <h2 className="font-serif text-2xl font-semibold text-[#514336]">
              Your little achievements
            </h2>
            <p className="mt-1 text-sm text-[#A29588]">
              Look how far you've come!
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="group rounded-[23px] border border-[#EBE3D9] bg-[#FFFEFC] p-5 shadow-[0_5px_25px_rgba(100,75,50,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <p className="text-sm font-medium text-[#9A8D80]">
                      {stat.title}
                    </p>

                    <div className="rounded-2xl bg-[#F1E9DE] p-3">
                      <Icon size={19} className="text-[#9B8060]" />
                    </div>
                  </div>

                  <h3 className="text-3xl font-semibold text-[#514336]">
                    {stat.value}
                  </h3>

                  <p className="mt-2 text-xs text-[#A99D91]">
                    {stat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* MAIN CONTENT */}
        <section className="grid gap-6 xl:grid-cols-3">

          {/* TODAY'S HABITS */}
          <div className="rounded-[26px] border border-[#EBE3D9] bg-[#FFFEFC] p-6 shadow-[0_5px_25px_rgba(100,75,50,0.04)] md:p-8 xl:col-span-2">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Sun size={19} className="text-[#B69B7D]" />
                  <h2 className="font-serif text-2xl font-semibold text-[#514336]">
                    Today's priorities
                  </h2>
                </div>

                <p className="mt-2 text-sm text-[#A29588]">
                  Make today a little more meaningful.
                </p>
              </div>

              <span className="rounded-full bg-[#F1E9DE] px-4 py-2 text-xs font-semibold text-[#92775B]">
                {completedHabits}/{totalHabits} DONE
              </span>
            </div>

            {/* PROGRESS BAR */}
            <div className="mb-7 h-2 overflow-hidden rounded-full bg-[#F0EBE4]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#B69B7D] to-[#D2BDA2] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* REAL HABITS FROM SUPABASE */}
            <div className="space-y-3">
              {safeHabits.length > 0 ? (
                safeHabits.map((habit) => {
                  const done = completedHabitIds.has(habit.id);

                  return (
                    <div
                      key={habit.id}
                      className={`group flex items-center gap-4 rounded-2xl border p-4 transition ${
                        done
                          ? "border-[#EDE5DA] bg-[#FAF7F2]"
                          : "border-[#EFE8DF] bg-white hover:bg-[#FBF8F3]"
                      }`}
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
                        <p
                          className={`font-semibold ${
                            done
                              ? "text-[#A99D91] line-through"
                              : "text-[#51463B]"
                          }`}
                        >
                          {habit.name}
                        </p>

                        <p className="mt-1 flex items-center gap-1.5 text-xs text-[#A99D91]">
                          <Clock3 size={12} />
                          {habit.preferred_time || "Anytime"}
                        </p>
                      </div>

                      {done ? (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E9E0D4]">
                          <CheckCircle2
                            size={19}
                            className="text-[#987C5D]"
                          />
                        </div>
                      ) : (
                        <div className="h-7 w-7 rounded-full border-2 border-[#DED3C4]" />
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-dashed border-[#D9CABB] bg-[#FBF8F3] px-5 py-10 text-center">
                  <div className="text-4xl">🌷</div>
                  <h3 className="mt-4 font-serif text-xl font-semibold text-[#514336]">
                    Your journey starts here
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#A29588]">
                    You haven't added any habits yet. Start with one small
                    promise to yourself.
                  </p>
                  <a
                    href="/user/habits"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#806B55] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#6D5945]"
                  >
                    <Plus size={16} />
                    Create your first habit
                  </a>
                </div>
              )}
            </div>

            <a
              href="/user/habits"
              className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[#D9CABB] py-3 text-sm font-semibold text-[#9B8060] transition hover:bg-[#F8F3EC]"
            >
              View all habits
              <ArrowRight size={16} />
            </a>
          </div>

          {/* DAILY GOAL */}
          <div className="flex flex-col rounded-[26px] border border-[#EBE3D9] bg-[#FFFEFC] p-6 shadow-[0_5px_25px_rgba(100,75,50,0.04)] md:p-8">
            <div className="flex items-center gap-2">
              <Target size={19} className="text-[#A58B6B]" />
              <h2 className="font-serif text-2xl font-semibold text-[#514336]">
                Daily goal
              </h2>
            </div>

            <p className="mt-2 text-sm text-[#A29588]">
              You're making progress!
            </p>

            <div className="flex flex-1 items-center justify-center py-10">
              <div
                className="relative flex h-48 w-48 items-center justify-center rounded-full"
                style={{
                  background: `conic-gradient(#B69B7D ${progress * 3.6}deg, #F0EBE4 0deg)`,
                }}
              >
                <div className="flex h-40 w-40 flex-col items-center justify-center rounded-full bg-[#FFFEFC]">
                  <span className="text-4xl font-semibold text-[#514336]">
                    {progress}%
                  </span>
                  <span className="mt-1 text-xs text-[#A29588]">
                    Completed
                  </span>
                  <span className="mt-2 text-xl">✿</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#F3EDE4] p-5">
              <div className="flex items-center gap-2">
                <Sparkles size={17} className="text-[#A58B6B]" />
                <p className="font-semibold text-[#806B55]">
                  {progress === 100 && totalHabits > 0
                    ? "You did it! So proud of you!"
                    : "Keep going, lovely!"}
                </p>
              </div>

              <p className="mt-2 text-sm leading-6 text-[#9A8875]">
                {totalHabits - completedHabits > 0
                  ? `${totalHabits - completedHabits} more habits to complete today. You've got this!`
                  : totalHabits > 0
                    ? "You've completed everything today. Take a moment to celebrate!"
                    : "Add your first habit and start building your routine."}
              </p>
            </div>
          </div>
        </section>

        {/* BOTTOM REMINDER */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[#EBE3D9] bg-[#EFE7DC] p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white p-3">
              <Coffee size={21} className="text-[#A58B6B]" />
            </div>

            <div>
              <p className="font-semibold text-[#514336]">
                Don't forget to take a break!
              </p>
              <p className="mt-1 text-xs text-[#968674]">
                Rest is productive too. Take care of yourself. ♡
              </p>
            </div>
          </div>

          <Moon size={23} className="text-[#A58B6B]" />
        </section>

        {/* FOOTER */}
        <footer className="border-t border-[#E8DED2] pt-6 text-center">
          <p className="text-xs tracking-[0.2em] text-[#A29588]">
            A LITTLE SPACE FOR BIG DREAMS
          </p>
          <p className="mt-2 font-serif text-sm italic text-[#A58B6B]">
            Becoming her, one day at a time. ♡
          </p>
        </footer>
      </div>
    </main>
  );
}
