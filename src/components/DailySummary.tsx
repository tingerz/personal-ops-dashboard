"use client";

import { useMemo } from "react";
import { isToday, isTomorrow, isPast, format } from "date-fns";
import { Item } from "@/lib/types";

export default function DailySummary({ items }: { items: Item[] }) {
  const summary = useMemo(() => {
    const active = items.filter((i) => i.status === "active");
    const overdue = active.filter(
      (i) => i.dueDate && isPast(new Date(i.dueDate)) && !isToday(new Date(i.dueDate))
    );
    const dueToday = active.filter(
      (i) => i.dueDate && isToday(new Date(i.dueDate))
    );
    const dueTomorrow = active.filter(
      (i) => i.dueDate && isTomorrow(new Date(i.dueDate))
    );
    const highPriority = active.filter((i) => i.priority === "high");
    const followUps = active.filter((i) => i.category === "follow-up");

    return { active, overdue, dueToday, dueTomorrow, highPriority, followUps };
  }, [items]);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  return (
    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white">
      <h2 className="text-lg font-semibold opacity-90">{greeting}</h2>
      <p className="text-2xl font-bold mt-1">
        {format(new Date(), "EEEE, MMMM d")}
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5">
        <SummaryCard
          label="Overdue"
          count={summary.overdue.length}
          color={summary.overdue.length > 0 ? "bg-red-500/30" : "bg-white/10"}
          urgent={summary.overdue.length > 0}
        />
        <SummaryCard
          label="Due Today"
          count={summary.dueToday.length}
          color="bg-white/10"
        />
        <SummaryCard
          label="Due Tomorrow"
          count={summary.dueTomorrow.length}
          color="bg-white/10"
        />
        <SummaryCard
          label="High Priority"
          count={summary.highPriority.length}
          color={summary.highPriority.length > 0 ? "bg-amber-500/30" : "bg-white/10"}
        />
        <SummaryCard
          label="Follow-ups"
          count={summary.followUps.length}
          color="bg-white/10"
        />
        <SummaryCard
          label="Active Items"
          count={summary.active.length}
          color="bg-white/10"
        />
      </div>

      {summary.overdue.length > 0 && (
        <div className="mt-4 p-3 bg-red-500/20 rounded-lg">
          <p className="text-sm font-medium">Needs attention:</p>
          <ul className="mt-1 space-y-1">
            {summary.overdue.slice(0, 3).map((item) => (
              <li key={item.id} className="text-sm opacity-90">
                • {item.title}
                {item.contact && (
                  <span className="opacity-70"> — {item.contact.name}</span>
                )}
              </li>
            ))}
            {summary.overdue.length > 3 && (
              <li className="text-sm opacity-70">
                + {summary.overdue.length - 3} more
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  count,
  color,
  urgent,
}: {
  label: string;
  count: number;
  color: string;
  urgent?: boolean;
}) {
  return (
    <div className={`${color} rounded-xl p-3 ${urgent ? "animate-pulse" : ""}`}>
      <p className="text-2xl font-bold">{count}</p>
      <p className="text-xs opacity-75 mt-0.5">{label}</p>
    </div>
  );
}
