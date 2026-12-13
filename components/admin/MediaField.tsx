"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Loader2, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function MediaField({
  name,
  label,
  defaultValue = "",
  accept = "image",
  hint,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  accept?: "image" | "pdf";
  hint?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  async function upload(file: File) {
    setBusy(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("kind", accept);
      const response = await fetch("/api/admin/media/upload", { method: "POST", body });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setError(data.error || "Upload failed.");
        return;
      }
      setValue(data.url);
    } catch {
      setError("Upload failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <label className="field-label" htmlFor={`${name}-url`}>{label}</label>
      <input type="hidden" name={name} value={value} />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        {value && accept === "image" && (
          <span className="relative h-16 w-16 shrink-0 overflow-hidden border-2 border-ink bg-bone">
            <Image src={value} alt="" fill sizes="64px" className="object-cover" unoptimized />
          </span>
        )}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex gap-2">
            <input
              id={`${name}-url`}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder={accept === "pdf" ? "/api/media/file.pdf" : "https://… or upload"}
              className="input"
            />
            {value && (
              <button type="button" onClick={() => setValue("")} className="btn btn-sm" aria-label="Clear file">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept={accept === "pdf" ? "application/pdf" : "image/jpeg,image/png,image/webp,image/avif,image/gif"}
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
              className={cn("btn btn-sm", busy && "opacity-60")}
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              {busy ? "Uploading" : accept === "pdf" ? "Upload PDF" : "Upload image"}
            </button>
            <span className="text-[0.62rem] text-ink/45">
              {accept === "pdf" ? "PDF up to 20 MB" : "JPG, PNG, WebP, AVIF · 8 MB"}
            </span>
          </div>
          {error && <p className="error-text">{error}</p>}
          {hint && <p className="text-[0.68rem] text-ink/50">{hint}</p>}
        </div>
      </div>
    </div>
  );
}
