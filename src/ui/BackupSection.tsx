import { serializeBackup } from "@/util/backup";
import { importFile, type ImportStatus } from "@/util/importFile";
import { annotationsStore } from "@/util/storage";
import { useRef, useState } from "react";
import { openImportTab } from "./ImportView";

export function BackupSection() {
    const fileInput = useRef<HTMLInputElement>(null);
    const [status, setStatus] = useState<ImportStatus | null>(null);

    async function exportFile() {
        const annotations = await annotationsStore.getValue();
        const url = URL.createObjectURL(new Blob([serializeBackup(annotations)], { type: "application/json" }));

        const link = document.createElement("a");
        link.href = url;
        link.download = `annotabene-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        // Revoking right away can cancel the download
        setTimeout(() => URL.revokeObjectURL(url), 10_000);

        setStatus({ message: `Exported ${countOf(annotations.length)}.` });
    }

    async function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
        const input = event.target;
        const file = input.files?.[0];
        if (!file) return;

        setStatus(await importFile(file));
        // Otherwise choosing the same file again wouldn't fire a change event
        input.value = "";
    }

    return (
        <section className="field backup">
            <h2 className="field__label">Backup</h2>
            <div className="backup__actions">
                <button type="button" className="btn" onClick={exportFile}>
                    Export JSON
                </button>
                {import.meta.env.FIREFOX ? (
                    <button type="button" className="btn" onClick={openImportTab}>
                        Import JSON (opens a tab)
                    </button>
                ) : (
                    <>
                        <button type="button" className="btn" onClick={() => fileInput.current?.click()}>
                            Import JSON
                        </button>
                        <input
                            ref={fileInput}
                            type="file"
                            accept=".json,application/json"
                            hidden
                            onChange={handleChange}
                        />
                    </>
                )}
            </div>
            <p className={`backup__status${status?.isError ? " backup__status--error" : ""}`} role="status">
                {status?.message ??
                    "Importing adds to your annotations. If one exists in both, the latest edit is kept."}
            </p>
        </section>
    );
}

function countOf(count: number) {
    return `${count} ${count === 1 ? "annotation" : "annotations"}`;
}
