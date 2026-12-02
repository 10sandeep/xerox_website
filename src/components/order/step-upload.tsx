"use client";

import { useState } from "react";
import { Camera, FileText } from "lucide-react";
import { Alert } from "@/components/ui/misc";
import { ChoiceGroup } from "@/components/ui/choice-group";
import { FileCard } from "@/components/upload/file-card";
import { PrintOptionsForm } from "@/components/print/print-options-form";
import { FileDropzone } from "@/components/upload/file-dropzone";
import { uploadLimits } from "@/lib/config/site";
import { useOrder } from "@/lib/store/order-store";

export function StepUpload() {
  const order = useOrder();
  const [mode, setMode] = useState<"documents" | "photos">("documents");
  const [errors, setErrors] = useState<string[]>([]);

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-bold">Upload your files</h1>
        <p className="mt-1 text-muted-foreground">
          Add up to {uploadLimits.maxFilesPerOrder} documents or photos. Choose how each one is printed right below it.
        </p>
      </div>

      <ChoiceGroup
        name="upload-mode"
        ariaLabel="What are you printing?"
        value={mode}
        onChange={setMode}
        className="max-w-md"
        options={[
          { value: "documents", label: "Documents", description: "PDF, Word, PPT", icon: <FileText className="size-4" /> },
          { value: "photos", label: "Photos", description: "JPG, PNG prints", icon: <Camera className="size-4" /> },
        ]}
      />

      <FileDropzone
        key={mode}
        imagesOnly={mode === "photos"}
        onFiles={(files) =>
          setErrors(order.addFiles(files, { asPhoto: mode === "photos", imagesOnly: mode === "photos" }))
        }
      />

      {errors.length > 0 && (
        <Alert variant="error" title={errors.length === 1 ? "A file couldn't be added" : `${errors.length} files couldn't be added`}>
          <ul className="list-disc pl-4">
            {errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </Alert>
      )}

      {order.files.length > 0 && (
        <div className="grid gap-3">
          <p className="text-sm font-medium">
            {order.files.length} {order.files.length === 1 ? "file" : "files"} added
          </p>
          {order.files.map((f, i) => (
            <div key={f.id} className={i > 0 ? "mt-4 grid gap-6 border-t-2 border-dashed border-border pt-7" : "grid gap-6"}>
              <FileCard
                file={f}
                onRemove={() => order.removeFile(f.id)}
                onReplace={(nf) => {
                  const err = order.replaceFile(f.id, nf);
                  setErrors(err ? [err] : []);
                }}
                onPageCount={(n) => order.setManualPageCount(f.id, n)}
              />
              {f.status === "ready" && (
                <PrintOptionsForm
                  file={f}
                  onChange={(patch) => order.updateOptions(f.id, patch)}
                  onModeChange={(m) => order.setPrintMode(f.id, m)}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
