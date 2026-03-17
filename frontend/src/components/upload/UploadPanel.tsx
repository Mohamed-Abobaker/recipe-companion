import React from "react";

interface UploadPanelProps {
  selectedFile: File | null;
  threadId: string | null;
  runId: string | null;
  isUploading: boolean;
  error: string | null;
  fileMeta: {
    name: string;
    size: number;
    type: string;
  } | null;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onUpload: () => void;
}

export function UploadPanel({
  selectedFile,
  threadId,
  runId,
  isUploading,
  error,
  fileMeta,
  onFileChange,
  onUpload,
}: UploadPanelProps) {
  const canUpload = Boolean(selectedFile) && !isUploading;

  const visibleFileName = selectedFile
    ? selectedFile.name
    : fileMeta?.name
      ? fileMeta.name
      : "No file selected yet";

  const showLastSessionBadge = !selectedFile && Boolean(fileMeta?.name);

  return (
    <section className="rounded-[28px] border border-stone-300/70 bg-white/95 p-5 shadow-[0_12px_40px_rgba(28,25,23,0.08)] xl:sticky xl:top-6">
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-stone-900 text-xl text-white shadow-sm">
          📄
        </div>

        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-stone-900">
            Upload recipe
          </h2>
          <p className="mt-1 text-sm leading-6 text-stone-600">
            Add a PDF or text file, then jump straight into cooking.
          </p>

          {showLastSessionBadge && (
            <div className="mt-3 inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
              Last session: {fileMeta?.name}
            </div>
          )}
        </div>
      </div>

      <div className="mt-5 rounded-3xl border border-dashed border-stone-300 bg-stone-50 p-4">
        <p className="block text-sm font-semibold text-stone-800">
          Choose a recipe file
        </p>

        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-stone-200 bg-white px-3 py-3">
          <label
            htmlFor="recipe-upload"
            className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-stone-200 bg-stone-100 px-4 py-2 text-sm font-medium text-stone-800 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-400 hover:bg-stone-900 hover:text-white hover:shadow-md"
          >
            Choose file
          </label>

          <p className="min-w-0 truncate text-sm text-stone-600">
            {selectedFile
              ? selectedFile.name
              : (fileMeta?.name ?? "No file selected")}
          </p>
        </div>

        <input
          id="recipe-upload"
          type="file"
          accept=".pdf,.txt"
          onChange={onFileChange}
          className="hidden"
        />

        <div className="mt-4 rounded-2xl border border-stone-200 bg-white px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Selected file
          </p>
          <p className="mt-1 truncate text-sm font-medium text-stone-800">
            {visibleFileName}
          </p>
        </div>

        <button
          type="button"
          onClick={onUpload}
          disabled={!canUpload}
          className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium transition ${
            canUpload
              ? "cursor-pointer bg-stone-900 text-white hover:-translate-y-0.5 hover:bg-black"
              : "cursor-not-allowed bg-stone-300 text-stone-500"
          }`}
        >
          {isUploading && (
            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          )}
          {isUploading ? "Extracting recipe..." : "Upload and extract"}
        </button>

        {isUploading && (
          <div className="mt-4 rounded-2xl border border-stone-200 bg-white px-4 py-3">
            <p className="text-sm font-medium text-stone-800">
              Parsing your recipe...
            </p>
            <p className="mt-1 text-sm text-stone-600">
              Extracting ingredients, steps, timings, and servings.
            </p>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="mt-5 grid gap-3">
        <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Session thread
          </p>
          <p className="mt-2 break-all text-sm text-stone-700">
            {threadId ?? "Not created yet"}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Run ID
          </p>
          <p className="mt-2 break-all text-sm text-stone-700">
            {runId ?? "Not created yet"}
          </p>
        </div>
      </div>
    </section>
  );
}
