
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function toggleHabitCompletion(
    habitId: string,
    completedOn: string,
    isCompleted: boolean
) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "Please log in first." };

    if (!/^\d{4}-\d{2}-\d{2}$/.test(completedOn)) {
        return { error: "Invalid date." };
    }

    // Verify that this habit belongs to the logged-in user.
    const { data: habit, error: habitError } = await supabase
        .from("habits")
        .select("id")
        .eq("id", habitId)
        .eq("user_id", user.id)
        .single();

    if (habitError || !habit) {
        return { error: "Habit not found." };
    }

    if (isCompleted) {
        const { error } = await supabase
            .from("habit_logs")
            .delete()
            .eq("habit_id", habitId)
            .eq("user_id", user.id)
            .eq("completed_on", completedOn);

        if (error) return { error: error.message };
    } else {
        const { error } = await supabase
            .from("habit_logs")
            .upsert(
                {
                    habit_id: habitId,
                    user_id: user.id,
                    completed_on: completedOn,
                },
                {
                    onConflict: "habit_id,completed_on",
                    ignoreDuplicates: true,
                }
            );

        if (error) return { error: error.message };
    }

    revalidatePath("/user/dashboard");
    revalidatePath("/user/calendar");

    return { success: true };
}
