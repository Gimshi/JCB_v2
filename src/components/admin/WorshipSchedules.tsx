"use client";

import { useMemo, useState } from "react";
import type { WorshipCategory, WorshipSchedule } from "@/types";
import ScheduleFormCard, { type ScheduleFormValues } from "./jadwal/ScheduleFormCard";
import SchedulesTable from "./jadwal/SchedulesTable";

export default function WorshipSchedules({ initial }: { initial: WorshipSchedule[] }) {
  const [items, setItems] = useState<WorshipSchedule[]>(initial);
  const [editingItem, setEditingItem] = useState<WorshipSchedule | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<"ALL" | WorshipCategory>("ALL");

  const visible = useMemo(() => {
    const sorted = [...items].sort((a, b) =>
      `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
    );
    if (selectedCategory === "ALL") return sorted;
    return sorted.filter((s) => (s.category || "Ibadah Raya") === selectedCategory);
  }, [items, selectedCategory]);

  function handleSave(values: ScheduleFormValues, editingId: string | null) {
    if (editingId) {
      setItems((prev) => prev.map((i) => (i.id === editingId ? { ...i, ...values } : i)));
      setEditingItem(null);
      return;
    }
    setItems((prev) => [...prev, { id: `ws-${Date.now()}`, ...values }]);
  }

  function handleDelete(item: WorshipSchedule) {
    setItems((prev) => prev.filter((x) => x.id !== item.id));
    if (editingItem?.id === item.id) setEditingItem(null);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-4">
        <ScheduleFormCard
          key={editingItem ? editingItem.id : "new"}
          editingItem={editingItem}
          onCancelEdit={() => setEditingItem(null)}
          onSave={handleSave}
        />
      </div>

      <div className="lg:col-span-8">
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
  );
}
