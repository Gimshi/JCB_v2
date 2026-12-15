"use client";

import { useEffect, useMemo, useState } from "react";
import { Calendar, Search } from "lucide-react";
import ConfirmDeleteModal from "@/components/ui/atoms/ConfirmDeleteModal";
import EmptyStateCard from "@/components/ui/atoms/EmptyStateCard";
import StatusToast from "@/components/ui/atoms/StatusToast";
import TableSkeleton from "@/components/ui/atoms/TableSkeleton";
import type { ChurchEvent, EventStatus } from "@/types";
import { EVENT_CATEGORIES, EVENT_STATUS_LABELS, slugifyEventTitle } from "./acara/constants";
import EventFormModal, { type EventFormValues } from "./acara/EventFormModal";
import EventsTable from "./acara/EventsTable";
import EventStatusTabs from "./acara/EventStatusTabs";

export default function EventsManager({ initialEvents }: { initialEvents: ChurchEvent[] }) {
  const [events, setEvents] = useState<ChurchEvent[]>(initialEvents);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | EventStatus>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ChurchEvent | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ChurchEvent | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const counts = useMemo(
    () => ({
      total: events.length,
      published: events.filter((e) => e.status === "PUBLISHED").length,
      draft: events.filter((e) => e.status === "DRAFT").length,
      archived: events.filter((e) => e.status === "ARCHIVED").length,
    }),
    [events]
  );

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events
      .filter((e) => (statusFilter === "ALL" ? true : e.status === statusFilter))
      .filter((e) => (categoryFilter === "ALL" ? true : (e.category || "") === categoryFilter))
      .filter((e) => {
        if (!q) return true;
        return (
          e.title.toLowerCase().includes(q) ||
          e.location.toLowerCase().includes(q) ||
          (e.campus || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(a.dateStart).getTime() - new Date(b.dateStart).getTime());
  }, [events, search, statusFilter, categoryFilter]);

  function handleSave(values: EventFormValues) {
    const nowIso = new Date().toISOString();
    const startIso = new Date(values.dateStart).toISOString();
    const endIso = values.dateEnd ? new Date(values.dateEnd).toISOString() : null;

    if (editingEvent) {
      setEvents((prev) =>
        prev.map((item) =>
          item.id === editingEvent.id
            ? {
                ...item,
                title: values.title.trim(),
                slug: slugifyEventTitle(values.title),
                description: values.description.trim() || null,
                dateStart: startIso,
                dateEnd: endIso,
                location: values.location.trim(),
                campus: values.campus.trim() || null,
                category: values.category,
                bannerUrl: values.bannerUrl || null,
                status: values.status,
                featured: values.featured,
                updatedAt: nowIso,
              }
            : item
        )
      );
      setToast("Perubahan acara berhasil disimpan (mode statis).");
    } else {
      const newEvent: ChurchEvent = {
        id: `evt-${Date.now()}`,
        title: values.title.trim(),
        slug: slugifyEventTitle(values.title) || `acara-${Date.now()}`,
        description: values.description.trim() || null,
        dateStart: startIso,
        dateEnd: endIso,
        location: values.location.trim(),
        campus: values.campus.trim() || null,
        category: values.category,
        bannerUrl: values.bannerUrl || null,
        status: values.status,
        featured: values.featured,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setEvents((prev) => [newEvent, ...prev]);
      setToast("Acara baru berhasil ditambahkan (mode statis).");
    }

    setIsModalOpen(false);
    setEditingEvent(null);
  }

  function handleToggleStatus(evt: ChurchEvent, nextStatus: EventStatus) {
    setEvents((prev) =>
      prev.map((item) =>
        item.id === evt.id ? { ...item, status: nextStatus, updatedAt: new Date().toISOString() } : item
      )
    );
    setToast(`Status "${evt.title}" diubah ke ${EVENT_STATUS_LABELS[nextStatus]}.`);
  }

  function handleToggleFeatured(evt: ChurchEvent) {
    setEvents((prev) =>
      prev.map((item) =>
        item.id === evt.id
          ? { ...item, featured: !item.featured, updatedAt: new Date().toISOString() }
          : item
      )
    );
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    setEvents((prev) => prev.filter((item) => item.id !== deleteTarget.id));
    setToast(`Acara "${deleteTarget.title}" dihapus dari daftar.`);
    setDeleteTarget(null);
  }

  function handleRefresh() {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setToast("Daftar acara diperbarui.");
    }, 550);
  }

  function resetFilters() {
    setSearch("");
    setStatusFilter("ALL");
    setCategoryFilter("ALL");
  }

  const hasActiveFilter = Boolean(search || statusFilter !== "ALL" || categoryFilter !== "ALL");

  return (
    <div className="space-y-6">
      <EventStatusTabs
        counts={counts}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        onCreate={() => {
          setEditingEvent(null);
          setIsModalOpen(true);
        }}
      />

      <StatusToast message={toast} onDismiss={() => setToast(null)} />

      <div className="bg-surface-container-lowest p-4 rounded-2xl border border-outline-variant/40 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul acara, lokasi, atau kampus..."
            aria-label="Cari acara"
            className="w-full rounded-xl border border-outline-variant/60 pl-10 pr-4 py-2.5 text-sm bg-surface text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter kategori acara"
          className="rounded-xl border border-outline-variant/60 px-3.5 py-2.5 text-sm bg-surface text-on-surface md:w-56 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <option value="ALL">Semua Kategori</option>
          {EVENT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {isRefreshing ? (
        <TableSkeleton rows={3} />
      ) : filteredEvents.length === 0 ? (
        <EmptyStateCard
          icon={<Calendar className="w-5 h-5 text-secondary" />}
          title="Tidak ada acara ditemukan"
          description={
            events.length === 0
              ? "Belum ada acara yang dibuat. Tambahkan acara pertama untuk ditampilkan kepada jemaat."
              : "Tidak ada acara yang cocok dengan kata kunci atau filter yang dipilih."
          }
          actions={
            <>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 text-xs font-semibold text-secondary hover:bg-surface-container"
                >
                  Reset Filter
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditingEvent(null);
                  setIsModalOpen(true);
                }}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider"
              >
                Tambah Acara
              </button>
            </>
          }
        />
      ) : (
        <EventsTable
          events={filteredEvents}
          onToggleStatus={handleToggleStatus}
          onToggleFeatured={handleToggleFeatured}
          onEdit={(evt) => {
            setEditingEvent(evt);
            setIsModalOpen(true);
          }}
          onDelete={setDeleteTarget}
        />
      )}

      {isModalOpen && (
        <EventFormModal
          key={editingEvent ? editingEvent.id : "new"}
          open={isModalOpen}
          editingEvent={editingEvent}
          onClose={() => {
            setIsModalOpen(false);
            setEditingEvent(null);
          }}
          onSave={handleSave}
        />
      )}

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Hapus Acara?"
        titleId="delete-event-title"
        description={
          deleteTarget ? (
            <>
              Acara <strong className="text-on-surface">{deleteTarget.title}</strong> akan dihapus
              dari daftar. Tindakan ini bersifat sementara pada prototipe UI.
            </>
          ) : null
        }
      />
    </div>
  );
}
