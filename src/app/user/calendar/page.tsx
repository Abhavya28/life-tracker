
import { redirect } from "next/navigation";
import CalendarView from "@/src/components/pages/calander";
import { createClient } from "@/lib/supabase/server";

export default async function CalendarPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: logs, error: logsError } = await supabase
    .from("habit_logs")
    .select(`
      id,
      completed_on,
      habit_id,
      habits (
        id,
        name,
        emoji,
        color
      )
    `)
    .eq("user_id", user.id)
    .order("completed_on", { ascending: true });

  if (logsError) {
    console.error(logsError.message);
    throw new Error("Could not load your calendar.");
  }

  const { data: events, error: eventsError } = await supabase
    .from("calendar_events")
    .select("*")
    .eq("user_id", user.id)
    .order("date", { ascending: true });

  if (eventsError) {
    console.error(eventsError.message);
    throw new Error("Could not load your events.");
  }

  return (
    <CalendarView
      logs={logs ?? []}
      events={events ?? []}
    />
  );
}
