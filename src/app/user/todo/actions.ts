"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function addTodo(
    title: string,
    periodType: "monthly" | "weekly",
    periodStart: string,
    priority: "low" | "medium" | "high"
) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "Please log in first." };

    const cleanTitle = title.trim();

    if (!cleanTitle) return { error: "Please enter a task." };

    if (!["monthly", "weekly"].includes(periodType)) {
        return { error: "Invalid task period." };
    }

    if (!["low", "medium", "high"].includes(priority)) {
        return { error: "Invalid priority." };
    }

    const { error } = await supabase.from("todos").insert({
        user_id: user.id,
        title: cleanTitle,
        period_type: periodType,
        period_start: periodStart,
        priority,
    });

    if (error) return { error: error.message };

    revalidatePath("/user/todo");
    return { success: true };
}

export async function toggleTodo(id: string, isCompleted: boolean) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "Please log in first." };

    const { error } = await supabase
        .from("todos")
        .update({ is_completed: isCompleted })
        .eq("id", id)
        .eq("user_id", user.id);

    if (error) return { error: error.message };

    revalidatePath("/user/todo");
    return { success: true };
}

export async function deleteTodo(id: string) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "Please log in first." };

    const { error } = await supabase
        .from("todos")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

    if (error) return { error: error.message };

    revalidatePath("/user/todo");
    return { success: true };
}

export async function updateTodoTitle(id: string, title: string) {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "Please log in first." };

    const cleanTitle = title.trim();

    if (!cleanTitle) {
        return { error: "Task name cannot be empty." };
    }

    const { error } = await supabase
        .from("todos")
        .update({ title: cleanTitle })
        .eq("id", id)
        .eq("user_id", user.id);

    if (error) return { error: error.message };

    revalidatePath("/user/todo");
    return { success: true };
}