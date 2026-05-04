"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createItem } from "@/lib/actions";

export default function QuickCapture({
  onItemCreated,
}: {
  onItemCreated?: () => void;
}) {
  const [input, setInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastCreated, setLastCreated] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = useCallback(async () => {
    const text = input.trim();
    if (!text || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const item = await createItem(text);
      setLastCreated(
        `${item.category} → "${item.title}" (${item.priority} priority)`
      );
      setInput("");
      onItemCreated?.();
      setTimeout(() => setLastCreated(null), 3000);
    } finally {
      setIsSubmitting(false);
    }
  }, [input, isSubmitting, onItemCreated]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key === "k"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }

      if (e.key === "Escape" && document.activeElement === inputRef.current) {
        inputRef.current?.blur();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="w-full">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleSubmit();
            }
          }}
          placeholder="Capture anything... (⌘K to focus)"
          disabled={isSubmitting}
          className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all text-base disabled:opacity-50"
          autoFocus
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {input.trim() && (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isSubmitting ? "..." : "Add"}
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-xs text-gray-400 bg-gray-100 rounded border border-gray-200">
            ⏎
          </kbd>
        </div>
      </div>
      {lastCreated && (
        <p className="mt-2 text-sm text-green-600 animate-fade-in">
          Created: {lastCreated}
        </p>
      )}
    </div>
  );
}
