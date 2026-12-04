
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import HabitsManager from "@/src/app/user/habits/HabitsManagement";

export default async function HabitsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: habits, error } = await supabase
    .from("habits")
    .select("id, name, emoji, preferred_time, color, is_active")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main className="min-h-screen bg-[#F7F4EE] px-5 py-10 md:px-10">
        <div className="mx-auto max-w-7xl rounded-2xl border border-red-200 bg-white p-6 text-sm text-red-600">
          Could not load your habits: {error.message}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F7F4EE] px-5 py-8 text-[#493E35] md:px-10 md:py-10">
      <div className="mx-auto max-w-7xl space-y-9">
        <HabitsManager initialHabits={habits || []} />
      </div>
    </main>
  );
}
