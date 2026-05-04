"use client";

import { useState, useCallback } from "react";
import { format, addDays, addHours } from "date-fns";
import { Item } from "@/lib/types";

const PRIORITY_STYLES = {
  high: "border-l-red-500 bg-red-50",
  medium: "border-l-amber-400 bg-amber-50",
  low: "border-l-gray-300 bg-gray-50",
};

const CATEGORY_BADGES = {
  "follow-up": { label: "Follow-up", className: "bg-purple-100 text-purple-700" },
  task: { label: "Task", className: "bg-blue-100 text-blue-700" },
  reminder: { label: "Reminder", className: "bg-green-100 text-green-700" },
};

const SOURCE_ICONS: Record<string, string> = {
  email: "✉",
  meeting: "📅",
  calendar: "🗓",
  manual: "✏",
};

interface ItemCardProps {
  item: Item;
  onStatusChange: (id: string, status: string) => void;
  onSnooze: (id: string, until: Date) => void;
  onDelete: (id: string) => void;
  compact?: boolean;
}

export default function ItemCard({
  item,
  onStatusChange,
  onSnooze,
  onDelete,
  compact = false,
}: ItemCardProps) {
  const [showSnooze, setShowSnooze] = useState(false);

  const handleComplete = useCallback(() => {
    onStatusChange(item.id, "done");
  }, [item.id, onStatusChange]);

  const handleReopen = useCallback(() => {
    onStatusChange(item.id, "active");
  }, [item.id, onStatusChange]);

  const snoozeOptions = [
    { label: "2 hours", date: addHours(new Date(), 2) },
    { label: "Tomorrow", date: addDays(new Date(), 1) },
    { label: "Next week", date: addDays(new Date(), 7) },
    { label: "3 days", date: addDays(new Date(), 3) },
  ];

  const isDone = item.status === "done";

  return (
    <div
      className={`border-l-4 rounded-lg p-3 transition-all hover:shadow-md ${
        PRIORITY_STYLES[item.priority]
      } ${isDone ? "opacity-50" : ""} ${compact ? "py-2" : ""}`}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={isDone ? handleReopen : handleComplete}
          className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
            isDone
              ? "border-green-500 bg-green-500 text-white"
              : "border-gray-300 hover:border-green-400"
          }`}
          title={isDone ? "Reopen" : "Mark complete"}
        >
          {isDone && (
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`font-medium text-gray-900 ${isDone ? "line-through" : ""}`}>
              {item.title}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_BADGES[item.category].className}`}>
              {CATEGORY_BADGES[item.category].label}
            </span>
            <span className="text-xs" title={item.source}>
              {SOURCE_ICONS[item.source] || ""}
            </span>
          </div>

          <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
            {item.dueDate && (
              <span className={new Date(item.dueDate) < new Date() && !isDone ? "text-red-600 font-medium" : ""}>
                Due {format(new Date(item.dueDate), "MMM d, h:mm a")}
              </span>
            )}
            {item.contact && (
              <span className="text-purple-600">
                {item.contact.name}
                {item.contact.company && ` (${item.contact.company})`}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          {!isDone && (
            <div className="relative">
              <button
                onClick={() => setShowSnooze(!showSnooze)}
                className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-100 rounded-lg transition-colors"
                title="Snooze"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </button>
              {showSnooze && (
                <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-10 w-32">
                  {snoozeOptions.map((opt) => (
                    <button
                      key={opt.label}
                      onClick={() => {
                        onSnooze(item.id, opt.date);
                        setShowSnooze(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          <button
            onClick={() => onDelete(item.id)}
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
