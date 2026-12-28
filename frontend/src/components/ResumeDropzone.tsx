import { FileText, Upload, X } from "lucide-react";
import { useRef, useState, type DragEvent } from "react";

interface Props {
  file: File | null;
  disabled: boolean;
  onSelect: (file: File) => void;
  onClear: () => void;
}

function formatSize(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function ResumeDropzone({ file, disabled, onSelect, onClear }: Props) {
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    const dropped = event.dataTransfer.files[0];
    if (dropped && !disabled) onSelect(dropped);
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={handleDrop}
      className={`flex min-h-28 items-center rounded-lg border border-dashed transition-colors has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-accent ${
        dragging ? "border-accent bg-accent-soft" : "border-control bg-sunken"
      }`}
    >
      <label
        className={`flex min-w-0 flex-1 items-center gap-4 self-stretch p-4 ${disabled ? "" : "cursor-pointer"}`}
      >
        <input
          ref={input}
          type="file"
          accept=".pdf,application/pdf"
          className="sr-only"
          disabled={disabled}
          aria-label="Resume PDF"
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            event.target.value = ""; // so choosing the same file again fires onChange
            if (chosen) onSelect(chosen);
          }}
        />
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent">
          {file ? <FileText size={20} aria-hidden /> : <Upload size={20} aria-hidden />}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-medium">
            {file ? file.name : dragging ? "Drop to add your resume" : "Drop your resume here"}
          </span>
          <span className="block text-sm text-muted">
            {file ? `${formatSize(file.size)}. Click to replace.` : "or click to choose a PDF, up to 10 MB"}
          </span>
        </span>
      </label>
      {file && !disabled && (
        <button
          type="button"
          aria-label="Remove resume"
          onClick={() => {
            onClear();
            input.current?.focus();
          }}
          className="mr-3 grid size-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-line hover:text-ink"
        >
          <X size={18} aria-hidden />
        </button>
      )}
    </div>
  );
}
