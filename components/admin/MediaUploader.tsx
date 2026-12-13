"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileUp, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function MediaUploader() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  async function upload(file: File) {
    setBusy(true);
    setError("");
    setDone("");
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("kind", file.type === "application/pdf" ? "pdf" : "image");
      const response = await fetch("/api/admin/media/upload", { method: "POST", body });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setError(data.error || "Upload failed.");
        return;
      }
      setDone(`${file.name} uploaded.`);
      router.refresh();
    } catch {
      setError("Upload failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-3 border-2 border-dashed border-ink/30 bg-paper p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold">Upload media</p>
          <p className="mt-0.5 text-[0.68rem] text-ink/50">
            JPG, PNG, WebP, AVIF, GIF up to 8 MB · PDF up to 20 MB. SVG is not accepted.
          </p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif,application/pdf"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
            event.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className={cn("btn btn-sm btn-primary shrink-0", busy && "opacity-60")}
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileUp className="h-3.5 w-3.5" />}
          {busy ? "Uploading…" : "Choose file"}
        </button>
      </div>
      {error && <p className="error-text mt-2">{error}</p>}
      {done && <p className="mt-2 text-xs text-green-800">{done}</p>}
    </div>
  );
}
