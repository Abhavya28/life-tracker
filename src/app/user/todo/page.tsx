import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import TodoPlanner from "@/src/components/pages/todo";

export default async function TodoPage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: todos, error } = await supabase
        .from("todos")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Todo fetching error:", error.message);
        throw new Error("Could not load your tasks.");
    }

    return <TodoPlanner todos={todos ?? []} />;
}