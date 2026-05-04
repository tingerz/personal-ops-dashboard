"use client";

import { useCallback, useState } from "react";
import {
  format,
  isToday,
  isTomorrow,
  startOfDay,
  eachDayOfInterval,
  addDays,
} from "date-fns";
import { Item, CalendarEvent } from "@/lib/types";
import { useAsyncData } from "@/lib/useAsyncData";

interface CalendarData {
  events: CalendarEvent[];
  items: Item[];
}

export default function CalendarPage() {
  const [daysAhead, setDaysAhead] = useState(7);

  const fetchCalendar = useCallback(async () => {
    const res = await fetch(`/api/calendar?days=${daysAhead}`);
    return res.json() as Promise<CalendarData>;
  }, [daysAhead]);

  const { data, loading } = useAsyncData(fetchCalendar, [daysAhead]);

  const events = data?.events || [];
  const items = data?.items || [];

  const days = eachDayOfInterval({
    start: startOfDay(new Date()),
    end: addDays(new Date(), daysAhead - 1),
  });

  const getItemsForDay = (day: Date) =>
    items.filter(
      (item) =>
        item.dueDate &&
        format(new Date(item.dueDate), "yyyy-MM-dd") === format(day, "yyyy-MM-dd")
    );

  const getEventsForDay = (day: Date) =>
    events.filter(
      (event) =>
        format(new Date(event.startTime), "yyyy-MM-dd") ===
        format(day, "yyyy-MM-dd")
    );

  const dayLabel = (day: Date) => {
    if (isToday(day)) return "Today";
    if (isTomorrow(day)) return "Tomorrow";
    return format(day, "EEEE");
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-400">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendar View</h1>
          <p className="text-sm text-gray-500 mt-1">
            Tasks and events aligned with your schedule
          </p>
        </div>
        <div className="flex items-center gap-2">
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              onClick={() => setDaysAhead(d)}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                daysAhead === d
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {days.map((day) => {
          const dayItems = getItemsForDay(day);
          const dayEvents = getEventsForDay(day);
          const hasContent = dayItems.length > 0 || dayEvents.length > 0;

          return (
            <div
              key={day.toISOString()}
              className={`rounded-xl border ${
                isToday(day)
                  ? "border-blue-200 bg-blue-50/50"
                  : "border-gray-200 bg-white"
              } p-4`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold ${
                    isToday(day)
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {format(day, "d")}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{dayLabel(day)}</p>
                  <p className="text-xs text-gray-400">
                    {format(day, "MMMM d, yyyy")}
                  </p>
                </div>
                {hasContent && (
                  <span className="ml-auto text-xs text-gray-400">
                    {dayItems.length} task{dayItems.length !== 1 ? "s" : ""}
                    {dayEvents.length > 0 &&
                      `, ${dayEvents.length} event${dayEvents.length !== 1 ? "s" : ""}`}
                  </span>
                )}
              </div>

              {dayEvents.length > 0 && (
                <div className="space-y-2 mb-3">
                  {dayEvents.map((event) => (
                    <div
                      key={event.id}
                      className="flex items-center gap-3 px-3 py-2 bg-indigo-50 rounded-lg border border-indigo-100"
                    >
                      <div className="w-1 h-8 bg-indigo-400 rounded-full" />
                      <div>
                        <p className="text-sm font-medium text-indigo-900">
                          {event.title}
                        </p>
                        <p className="text-xs text-indigo-600">
                          {format(new Date(event.startTime), "h:mm a")} –{" "}
                          {format(new Date(event.endTime), "h:mm a")}
                          {event.location && ` · ${event.location}`}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {dayItems.length > 0 ? (
                <div className="space-y-1.5">
                  {dayItems.map((item) => (
                    <div
                      key={item.id}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm ${
                        item.status === "done"
                          ? "bg-gray-50 text-gray-400 line-through"
                          : item.priority === "high"
                          ? "bg-red-50 text-red-800"
                          : "bg-gray-50 text-gray-700"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          item.priority === "high"
                            ? "bg-red-500"
                            : item.priority === "medium"
                            ? "bg-amber-400"
                            : "bg-gray-300"
                        }`}
                      />
                      <span className="flex-1">{item.title}</span>
                      <span className="text-xs text-gray-400">
                        {item.category}
                      </span>
                      {item.contact && (
                        <span className="text-xs text-purple-600">
                          {item.contact.name}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                !hasContent && (
                  <p className="text-sm text-gray-300 text-center py-2">
                    Nothing scheduled
                  </p>
                )
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
