export interface Contact {
  id: string;
  name: string;
  email: string | null;
  company: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  items?: Item[];
  _count?: { items: number };
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  location: string | null;
  source: string;
  icsUrl: string | null;
  createdAt: string;
  items?: Item[];
}

export interface Item {
  id: string;
  rawText: string;
  title: string;
  category: "follow-up" | "task" | "reminder";
  priority: "high" | "medium" | "low";
  status: "active" | "done" | "snoozed";
  suggestedDate: string | null;
  dueDate: string | null;
  snoozedUntil: string | null;
  source: "manual" | "email" | "meeting" | "calendar";
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  contactId: string | null;
  contact: Contact | null;
  calendarEventId: string | null;
  calendarEvent: CalendarEvent | null;
}
