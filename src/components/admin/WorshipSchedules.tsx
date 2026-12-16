"use client";

import { useMemo, useState } from "react";
import { AlertCircle } from "lucide-react";
import {
  createScheduleAction,
  deleteScheduleAction,
  updateScheduleAction,
} from "@/actions/worship.actions";
import type { WorshipCategory, WorshipSchedule } from "@/types";
import ScheduleFormCard, { type ScheduleFormValues } from "./jadwal/ScheduleFormCard";
import SchedulesTable from "./jadwal/SchedulesTable";

export default function WorshipSchedules({ initial }: { initial: WorshipSchedule[] }) {
  const [items, setItems] = useState<WorshipSchedule[]>(initial);
  const [editingItem, setEditingItem] = useState<WorshipSchedule | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<"ALL" | WorshipCategory>("ALL");
  const [errorMsg, setErrorMsg] = useState("");

  const visible = useMemo(() => {
    const sorted = [...items].sort((a, b) =>
      `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
    );
    if (selectedCategory === "ALL") return sorted;
    return sorted.filter((s) => (s.category || "Ibadah Raya") === selectedCategory);
  }, [items, selectedCategory]);

  async function handleSave(values: ScheduleFormValues, editingId: string | null) {
    setErrorMsg("");
    const res = editingId
      ? await updateScheduleAction(editingId, values)
      : await createScheduleAction(values);

    if (!res.ok) {
      setErrorMsg(res.error.message);
      return;
    }

    const saved: WorshipSchedule = {
      ...res.data,
      category: res.data.category as WorshipCategory,
    };

    if (editingId) {
      setItems((prev) => prev.map((i) => (i.id === editingId ? saved : i)));
      setEditingItem(null);
      return;
    }
    setItems((prev) => [...prev, saved]);
  }

  async function handleDelete(item: WorshipSchedule) {
    setErrorMsg("");
    const res = await deleteScheduleAction(item.id);
    if (!res.ok) {
      setErrorMsg(res.error.message);
      return;
    }
    setItems((prev) => prev.filter((x) => x.id !== item.id));
    if (editingItem?.id === item.id) setEditingItem(null);
  }

  return (
    <div className="space-y-4">
      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-4 min-w-0">
          <ScheduleFormCard
            key={editingItem ? editingItem.id : "new"}
            editingItem={editingItem}
            onCancelEdit={() => setEditingItem(null)}
            onSave={handleSave}
          />
        </div>

        <div className="xl:col-span-8 min-w-0">
          <SchedulesTable
            schedules={visible}
            selectedCategory={selectedCategory}
            editingId={editingItem?.id ?? null}
            onCategoryChange={setSelectedCategory}
            onEdit={setEditingItem}
            onDelete={handleDelete}
          />
        </div>
      </div>
    </div>
  );
}
