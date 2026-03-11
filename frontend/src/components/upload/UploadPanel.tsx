import React from "react";

interface UploadPanelProps {
  selectedFile: File | null;
  threadId: string | null;
  runId: string | null;
  isUploading: boolean;
  error: string | null;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onUpload: () => void;
}

export function UploadPanel({
  selectedFile,
  threadId,
  runId,
  isUploading,
  error,
  onFileChange,
  onUpload,
}: UploadPanelProps) {
  // Keep the upload action clearly disabled until a file is selected so the entry point into the app feels obvious and intentional.
  const canUpload = Boolean(selectedFile) && !isUploading;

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
        </div>
      </div>

      <div className="mt-5 rounded-3xl border border-dashed border-stone-300 bg-stone-50 p-4">
        <label
          htmlFor="recipe-upload"
          className="block text-sm font-semibold text-stone-800"
        >
          Choose a recipe file
        </label>

        <input
          id="recipe-upload"
          type="file"
          accept=".pdf,.txt"
          onChange={onFileChange}
          className="mt-3 block w-full cursor-pointer rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-700 file:mr-4 file:rounded-lg file:border-0 file:bg-stone-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-stone-800 hover:file:bg-stone-200"
        />

        <div className="mt-4 rounded-2xl border border-stone-200 bg-white px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Selected file
          </p>
          <p className="mt-1 truncate text-sm font-medium text-stone-800">
            {selectedFile ? selectedFile.name : "No file selected yet"}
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
        {/* Parsing feedback is shown inline because recipe extraction can take a moment, and the user should always understand that the system is working. */}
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
