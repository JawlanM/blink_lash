"use client";

import { useEffect, useState } from "react";
import { Button, Card, Input, Textarea, BottomSheet, useToast, useConfirm } from "@/components/ui";

type Service = {
  id: string;
  name: string;
  eyebrow: string | null;
  description: string | null;
  durationMin: number;
  price: string;
  imageUrl: string | null;
  active: boolean;
};

export default function ServicesAdmin() {
  const { show } = useToast();
  const confirm = useConfirm();
  const [services, setServices] = useState<Service[]>([]);
  const [editing, setEditing] = useState<Partial<Service> | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = () => fetch("/api/admin/services").then((r) => r.json()).then(setServices);

  useEffect(() => {
    load();
  }, []);

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
    const data = await res.json();
    setUploading(false);
    if (data.url) setEditing((prev) => ({ ...prev, imageUrl: data.url }));
    else show(data.error || "Upload failed.", "error");
  };

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    const method = editing.id ? "PUT" : "POST";
    const url = editing.id ? `/api/admin/services/${editing.id}` : "/api/admin/services";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    setSaving(false);
    if (!res.ok) {
      show("Failed to save service.", "error");
      return;
    }
    show("Service saved.", "success");
    setEditing(null);
    load();
  };

  const remove = async (id: string) => {
    const ok = await confirm({ title: "Delete this service?", danger: true, confirmLabel: "Delete" });
    if (!ok) return;
    await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
    show("Service deleted.", "success");
    load();
  };

  return (
    <div className="px-5 py-8 md:px-8 md:py-10">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-gray-900">Services</h1>
        <Button size="sm" onClick={() => setEditing({})}>
          + Add Service
        </Button>
      </div>

      <div className="space-y-3">
        {services.map((s) => (
          <Card key={s.id} className="flex gap-4 items-center">
            {s.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.imageUrl} alt={s.name} className="w-16 h-16 rounded-xl object-cover" />
            )}
            <div className="flex-1">
              <p className="font-semibold text-gray-900">{s.name}</p>
              <p className="text-sm text-gray-500">
                ${s.price} · {s.durationMin} min
              </p>
            </div>
            <button onClick={() => setEditing(s)} className="text-sm text-brand font-medium">
              Edit
            </button>
            <button onClick={() => remove(s.id)} className="text-sm text-red-500 font-medium">
              Delete
            </button>
          </Card>
        ))}
      </div>

      <BottomSheet open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? "Edit Service" : "Add Service"}>
        {editing?.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={editing.imageUrl} alt="" className="w-full h-40 object-cover rounded-xl mb-3" />
        )}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
          className="mb-4 text-sm"
        />
        {uploading && <p className="text-sm text-gray-500 mb-2">Uploading...</p>}

        <Input
          placeholder="Eyebrow (e.g. Natural & Defined)"
          value={editing?.eyebrow || ""}
          onChange={(e) => setEditing({ ...editing, eyebrow: e.target.value })}
        />
        <Input
          placeholder="Service name"
          value={editing?.name || ""}
          onChange={(e) => setEditing({ ...editing, name: e.target.value })}
        />
        <Textarea
          placeholder="Description"
          value={editing?.description || ""}
          onChange={(e) => setEditing({ ...editing, description: e.target.value })}
          rows={2}
        />
        <div className="flex gap-3">
          <div className="w-1/2">
            <Input
              placeholder="Price"
              type="number"
              value={editing?.price || ""}
              onChange={(e) => setEditing({ ...editing, price: e.target.value })}
            />
          </div>
          <div className="w-1/2">
            <Input
              placeholder="Duration (min)"
              type="number"
              value={editing?.durationMin || ""}
              onChange={(e) => setEditing({ ...editing, durationMin: parseInt(e.target.value) || 0 })}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={() => setEditing(null)}>
            Cancel
          </Button>
          <Button fullWidth loading={saving} onClick={save}>
            Save
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
