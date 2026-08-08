"use client";

import { useEffect, useState } from "react";
import { Button, Card, Input, Textarea, useToast } from "@/components/ui";

interface SiteSettings {
  id: string;
  businessName: string;
  heroImageUrl: string | null;
  heroEyebrow: string;
  heroTitle: string;
  heroTitleItalic: string;
  rating: number;
  reviewCount: number;
  ctaHeadline: string;
  ctaHeadlineItalic: string;
  ctaSubtext: string;
  address: string;
  hours: string;
  phone: string;
  instagramUrl: string | null;
  facebookUrl: string | null;
}

type SettingsField = keyof Omit<SiteSettings, "id">;

export default function SettingsAdmin() {
  const { show } = useToast();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then(setSettings);
  }, []);

  const set = (key: SettingsField, value: string | number) => {
    setSettings((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
    const data = await res.json();
    setUploading(false);
    if (data.url) set("heroImageUrl", data.url);
    else show(data.error || "Upload failed.", "error");
  };

  const save = async () => {
    if (!settings) return;
    setSaving(true);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json();
      show(data.error || "Failed to save.", "error");
      return;
    }
    show("Settings saved.", "success");
  };

  if (!settings) return <p className="px-5 py-8 text-sm text-gray-500">Loading...</p>;

  return (
    <div className="px-5 py-8 md:px-8 md:py-10">
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-gray-900 mb-6">
        Site Settings
      </h1>

      <Card className="mb-4">
        <p className="text-sm font-medium text-gray-700 mb-3">Hero Image</p>
        {settings.heroImageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={settings.heroImageUrl} alt="Hero" className="w-full h-40 object-cover rounded-xl mb-3" />
        )}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
          className="text-sm"
        />
        {uploading && <p className="text-sm text-gray-500 mt-2">Uploading...</p>}
      </Card>

      <Card>
        <Input label="Business Name" value={settings.businessName} onChange={(e) => set("businessName", e.target.value)} />
        <Input label="Hero Eyebrow Text" value={settings.heroEyebrow} onChange={(e) => set("heroEyebrow", e.target.value)} />
        <Input label="Hero Title" value={settings.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} />
        <Input
          label="Hero Title (italic part)"
          value={settings.heroTitleItalic}
          onChange={(e) => set("heroTitleItalic", e.target.value)}
        />
        <div className="flex gap-3">
          <div className="w-1/2">
            <Input
              label="Rating (marketing copy)"
              type="number"
              step="0.1"
              min="0"
              max="5"
              value={settings.rating}
              onChange={(e) => set("rating", parseFloat(e.target.value))}
            />
          </div>
          <div className="w-1/2">
            <Input
              label="Review Count (marketing copy)"
              type="number"
              min="0"
              value={settings.reviewCount}
              onChange={(e) => set("reviewCount", parseInt(e.target.value) || 0)}
            />
          </div>
        </div>
        <p className="text-xs text-gray-400 -mt-3 mb-4">
          These are curated homepage numbers, separate from real staff ratings shown on the dashboard.
        </p>
        <Input label="CTA Headline" value={settings.ctaHeadline} onChange={(e) => set("ctaHeadline", e.target.value)} />
        <Input
          label="CTA Headline (italic part)"
          value={settings.ctaHeadlineItalic}
          onChange={(e) => set("ctaHeadlineItalic", e.target.value)}
        />
        <Textarea label="CTA Subtext" value={settings.ctaSubtext} onChange={(e) => set("ctaSubtext", e.target.value)} rows={2} />
        <Input label="Address" value={settings.address} onChange={(e) => set("address", e.target.value)} />
        <Input label="Hours" value={settings.hours} onChange={(e) => set("hours", e.target.value)} />
        <Input label="Phone" value={settings.phone} onChange={(e) => set("phone", e.target.value)} />
        <Input
          label="Instagram URL"
          value={settings.instagramUrl || ""}
          onChange={(e) => set("instagramUrl", e.target.value)}
        />
        <Input
          label="Facebook URL"
          value={settings.facebookUrl || ""}
          onChange={(e) => set("facebookUrl", e.target.value)}
        />
        <Button fullWidth loading={saving} onClick={save}>
          Save Changes
        </Button>
      </Card>
    </div>
  );
}
