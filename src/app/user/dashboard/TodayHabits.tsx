
"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Clock3, Circle } from "lucide-react";
import { toggleHabitCompletion } from "./actions";

type Habit = {
    id: string;
    name: string;
    emoji: string | null;
    preferred_time: string | null;
    color: string | null;
};

export default function TodayHabits({
    habits,
    completedIds,
    today,
}: {
    habits: Habit[];
    completedIds: string[];
    today: string;
}) {
    const [completed, setCompleted] = useState(completedIds);
    const [error, setError] = useState("");
    const [isPending, startTransition] = useTransition();

    const completedCount = completed.length;
    const totalCount = habits.length;

    const progress = totalCount
        ? Math.round((completedCount / totalCount) * 100)
        : 0;

    function handleToggle(habitId: string) {
        const wasCompleted = completed.includes(habitId);

        // Update the UI immediately.
        setCompleted((current) =>
            wasCompleted
                ? current.filter((id) => id !== habitId)
                : [...current, habitId]
        );

        setError("");

        startTransition(async () => {
            const result = await toggleHabitCompletion(
                habitId,
                today,
                wasCompleted
            );

            if (result?.error) {
                // Restore previous state if saving fails.
                setCompleted((current) =>
                    wasCompleted
                        ? [...current, habitId]
                        : current.filter((id) => id !== habitId)
                );

                setError(result.error);
            }
        });
    }

    return (
        <>
            {/* Progress */}
            <div className="mb-7 flex h-2 overflow-hidden rounded-full bg-[#F0EBE4]">
                <div
                    className="h-full rounded-full bg-gradient-to-r from-[#B69B7D] to-[#D2BDA2] transition-all duration-500"
                    style={{ width: `${progress}%` }}
                />
            </div>

            <div className="mb-5 flex items-center justify-between">
                <p className="text-xs text-[#A29588]">
                    {completedCount} of {totalCount} completed
                </p>

                <span className="text-xs font-semibold text-[#92775B]">
                    {progress}% DONE
                </span>
            </div>

            {/* Interactive habit cards */}
            <div className="space-y-3">
                {habits.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-[#D9CABB] bg-[#FBF8F3] px-5 py-10 text-center">
                        <p className="text-4xl">🌷</p>
                        <p className="mt-4 font-serif text-xl text-[#514336]">
                            Your journey starts here
                        </p>
                        <p className="mt-2 text-sm text-[#A29588]">
                            Add your first habit to start your routine.
                        </p>
                    </div>
                ) : (
                    habits.map((habit) => {
                        const done = completed.includes(habit.id);

                        return (
                            <button
                                key={habit.id}
                                type="button"
                                onClick={() => handleToggle(habit.id)}
                                disabled={isPending}
                                aria-pressed={done}
                                className={`group flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition ${done
                                        ? "border-[#EDE5DA] bg-[#FAF7F2]"
                                        : "border-[#EFE8DF] bg-white hover:bg-[#FBF8F3]"
                                    } disabled:cursor-wait`}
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
                                        className={`font-semibold ${done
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
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E9E0D4]">
                                        <CheckCircle2
                                            size={19}
                                            className="text-[#987C5D]"
                                        />
                                    </span>
                                ) : (
                                    <Circle
                                        size={27}
                                        className="text-[#DED3C4] transition group-hover:text-[#A58B6B]"
                                    />
                                )}
                            </button>
                        );
                    })
                )}
            </div>

            {error && (
                <p role="alert" className="mt-4 text-sm text-red-600">
                    {error}
                </p>
            )}

            <p className="mt-5 text-center text-xs text-[#A29588]">
                Tap a habit to mark it complete. Tap again to undo. ♡
            </p>
        </>
    );
}
