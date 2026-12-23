"use client";

import { useEffect, useRef, useState } from "react";

export function LocalImagePreview() {
  const [files, setFiles] = useState<{ id: number; name: string; url: string }[]>([]);
  const [error, setError] = useState("");
  const urls = useRef(new Set<string>());
  const sequence = useRef(0);
  useEffect(() => {
    const active = urls.current;
    return () => { active.forEach(url => URL.revokeObjectURL(url)); active.clear(); };
  }, []);

  function add(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError("Choose a JPEG, PNG or WebP image up to 5 MB.");
      return;
    }
    const url = URL.createObjectURL(file);
    urls.current.add(url);
    const entry = { id: ++sequence.current, name: file.name, url };
    setFiles(previous => [...previous, entry]);
    setError("");
  }

  return <div className="mt-5 border-t border-beige pt-4">
    <label className="block text-xs font-semibold">Preview a local image
      <input type="file" accept="image/jpeg,image/png,image/webp" className="mt-2 block w-full text-xs"
        onChange={event => { add(event.target.files?.[0]); event.target.value = ""; }} />
    </label>
    <p className="mt-2 text-xs text-muted">Local preview only · JPEG, PNG or WebP up to 5 MB. Files are not uploaded or added to the product.</p>
    {error && <p role="alert" className="mt-2 text-xs text-terracotta">{error}</p>}
    <div className="mt-3 flex flex-wrap gap-3">
      {files.map(file => <div key={file.id} className="w-24">
        {/* Object URLs are local to this browser session. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={file.url} alt={file.name} className="aspect-[3/4] w-full object-cover" />
        <p className="mt-1 truncate text-xs text-muted" title={file.name}>{file.name}</p>
        <button type="button" className="text-xs font-semibold underline" onClick={() => {
          URL.revokeObjectURL(file.url); urls.current.delete(file.url);
          setFiles(previous => previous.filter(item => item.id !== file.id));
        }}>Remove</button>
      </div>)}
    </div>
  </div>;
}
