"use client";

import { useState, useEffect, useCallback } from "react";
import { Item } from "@/lib/types";
import { useAsyncData } from "@/lib/useAsyncData";
import QuickCapture from "./QuickCapture";
import ItemCard from "./ItemCard";
import DailySummary from "./DailySummary";

type FilterCategory = "all" | "follow-up" | "task" | "reminder";
type FilterStatus = "active" | "done" | "all";

export default function Dashboard() {
  const [categoryFilter, setCategoryFilter] = useState<FilterCategory>("all");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("active");

  const fetchItems = useCallback(async () => {
    const params = new URLSearchParams();
    params.set("status", statusFilter);
    if (categoryFilter !== "all") params.set("category", categoryFilter);
    const res = await fetch(`/api/items?${params}`);
    return res.json() as Promise<Item[]>;
  }, [categoryFilter, statusFilter]);

  const { data: items, loading, refetch } = useAsyncData(
    fetchItems,
    [categoryFilter, statusFilter]
  );

  const handleStatusChange = useCallback(
    async (id: string, status: string) => {
      await fetch(`/api/items/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      refetch();
    },
    [refetch]
  );

  const handleSnooze = useCallback(
    async (id: string, until: Date) => {
      await fetch(`/api/items/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "snoozed", snoozedUntil: until.toISOString() }),
      });
      refetch();
    },
    [refetch]
  );

  const handleDelete = useCallback(
    async (id: string) => {
      await fetch(`/api/items/${id}`, { method: "DELETE" });
      refetch();
    },
    [refetch]
  );

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      switch (e.key) {
        case "1":
          setCategoryFilter("all");
          break;
        case "2":
          setCategoryFilter("follow-up");
          break;
        case "3":
          setCategoryFilter("task");
          break;
        case "4":
          setCategoryFilter("reminder");
          break;
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const categories: { key: FilterCategory; label: string; shortcut: string }[] = [
    { key: "all", label: "All", shortcut: "1" },
    { key: "follow-up", label: "Follow-ups", shortcut: "2" },
    { key: "task", label: "Tasks", shortcut: "3" },
    { key: "reminder", label: "Reminders", shortcut: "4" },
  ];

  const statuses: { key: FilterStatus; label: string }[] = [
    { key: "active", label: "Active" },
    { key: "done", label: "Done" },
    { key: "all", label: "All" },
  ];

  const activeItems = items || [];

  return (
    <div className="space-y-6">
      <DailySummary items={activeItems} />

      <QuickCapture onItemCreated={refetch} />

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
        <div className="flex items-center gap-1">
          {categories.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setCategoryFilter(cat.key)}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                categoryFilter === cat.key
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {cat.label}
              <kbd className="ml-1.5 text-xs opacity-50">{cat.shortcut}</kbd>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          {statuses.map((st) => (
            <button
              key={st.key}
              onClick={() => setStatusFilter(st.key)}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                statusFilter === st.key
                  ? "bg-gray-800 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : activeItems.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">No items yet</p>
          <p className="text-gray-300 text-sm mt-1">
            Type above to capture your first item
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {activeItems.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              onStatusChange={handleStatusChange}
              onSnooze={handleSnooze}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
