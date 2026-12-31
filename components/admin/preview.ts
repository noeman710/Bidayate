"use client";

import { useState } from "react";
import { toast } from "sonner";
import { common, fill } from "@/messages/staff";

/**
 * Stands in for the backend on screens that do not have one yet: changes live in memory until the
 * page reloads. To connect a screen, replace `useCollection` or `useKept` in it with a server action.
 */
const kept = new Map<string, unknown>();

/** Like `useState`, but the value survives moving between screens. */
export function useKept<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => (kept.has(key) ? (kept.get(key) as T) : initial));
  const change = (next: T) => {
    kept.set(key, next);
    setValue(next);
  };
  return [value, change] as const;
}

/** Forgets one value, for example text that has been saved. */
export const drop = (key: string) => kept.delete(key);

/** Forgets everything, so the next person to sign in starts fresh. */
export const forget = () => kept.clear();

export const confirmPreview = (message: string, name = "") =>
  toast.success(fill(message, { name }), { description: common.previewOnly });

/** A list whose entries can be saved, removed and reordered. */
export function useCollection<T extends { id: string }>(key: string, initial: T[]) {
  const [items, setItems] = useKept(key, initial);
  return {
    items,
    reorder(next: T[]) {
      setItems(next);
      confirmPreview(common.moved);
    },
    save(item: T, name: string) {
      const known = items.some((entry) => entry.id === item.id);
      setItems(known ? items.map((entry) => (entry.id === item.id ? item : entry)) : [...items, item]);
      confirmPreview(known ? common.saved : common.added, name);
    },
    remove(id: string, name: string) {
      setItems(items.filter((entry) => entry.id !== id));
      confirmPreview(common.removed, name);
    },
  };
}
