"use client";

import { useCallback } from "react";
import { format } from "date-fns";
import { Contact } from "@/lib/types";
import { useAsyncData } from "@/lib/useAsyncData";
import ItemCard from "@/components/ItemCard";
import { useState } from "react";

export default function RelationshipsPage() {
  const [selectedContact, setSelectedContact] = useState<string | null>(null);

  const fetchContacts = useCallback(async () => {
    const res = await fetch("/api/contacts");
    return res.json() as Promise<Contact[]>;
  }, []);

  const { data: contacts, loading, refetch } = useAsyncData(fetchContacts, []);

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
        body: JSON.stringify({
          status: "snoozed",
          snoozedUntil: until.toISOString(),
        }),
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

  if (loading) {
    return <div className="text-center py-12 text-gray-400">Loading...</div>;
  }

  const activeContacts = contacts || [];

  const groupedByCompany = activeContacts.reduce<Record<string, Contact[]>>(
    (acc, contact) => {
      const company = contact.company || "Personal";
      if (!acc[company]) acc[company] = [];
      acc[company].push(contact);
      return acc;
    },
    {}
  );

  const selected = activeContacts.find((c) => c.id === selectedContact);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">People & Companies</h1>
        <p className="text-sm text-gray-500 mt-1">
          Track relationships and associated tasks
        </p>
      </div>

      {activeContacts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-400 text-lg">No contacts yet</p>
          <p className="text-gray-300 text-sm mt-1">
            Contacts are auto-created when you mention people (e.g., &quot;follow
            up with Sarah&quot;)
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            {Object.entries(groupedByCompany)
              .sort(([a], [b]) => a.localeCompare(b))
              .map(([company, companyContacts]) => (
                <div key={company}>
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 mb-2">
                    {company}
                  </h3>
                  <div className="space-y-1">
                    {companyContacts.map((contact) => (
                      <button
                        key={contact.id}
                        onClick={() => setSelectedContact(contact.id)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg transition-colors flex items-center justify-between ${
                          selectedContact === contact.id
                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                            : "hover:bg-gray-100 text-gray-700"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-sm font-medium flex-shrink-0">
                            {contact.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{contact.name}</p>
                            {contact.email && (
                              <p className="text-xs text-gray-400">
                                {contact.email}
                              </p>
                            )}
                          </div>
                        </div>
                        {contact._count && (
                          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                            {contact._count.items}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
          </div>

          <div className="lg:col-span-2">
            {selected ? (
              <div className="space-y-4">
                <div className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-lg font-semibold">
                      {selected.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">
                        {selected.name}
                      </h2>
                      <div className="flex items-center gap-3 text-sm text-gray-500">
                        {selected.email && <span>{selected.email}</span>}
                        {selected.company && <span>{selected.company}</span>}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400 mt-3">
                    Added {format(new Date(selected.createdAt), "MMM d, yyyy")}
                  </p>
                </div>

                {selected.items && selected.items.length > 0 ? (
                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-gray-600">
                      Items ({selected.items.length})
                    </h3>
                    {selected.items.map((item) => (
                      <ItemCard
                        key={item.id}
                        item={item}
                        onStatusChange={handleStatusChange}
                        onSnooze={handleSnooze}
                        onDelete={handleDelete}
                        compact
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 text-center py-6">
                    No items for this contact
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <p>Select a contact to view details</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
