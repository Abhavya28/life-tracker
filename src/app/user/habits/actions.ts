
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function createHabit(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Please log in first." };

  const name = String(formData.get("name") || "").trim();
  const emoji = String(formData.get("emoji") || "✨");
  const preferred_time = String(
    formData.get("preferred_time") || "Anytime"
  );
  const color = String(formData.get("color") || "#EDE2D3");

  if (!name) return { error: "Please enter a habit name." };

  const { error } = await supabase.from("habits").insert({
    user_id: user.id,
    name,
    emoji,
    preferred_time,
    color,
  });

  if (error) return { error: error.message };

  revalidatePath("/user/habits");
  revalidatePath("/user/dashboard");

  return { success: true };
}

export async function toggleHabit(
  habitId: string,
  isActive: boolean
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Please log in first." };

  const { error } = await supabase
    .from("habits")
    .update({ is_active: isActive })
    .eq("id", habitId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/user/habits");
  revalidatePath("/user/dashboard");

  return { success: true };
}

export async function deleteHabit(habitId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Please log in first." };

  const { error } = await supabase
    .from("habits")
    .delete()
    .eq("id", habitId)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/user/habits");
  revalidatePath("/user/dashboard");

  return { success: true };
}
