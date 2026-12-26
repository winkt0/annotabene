import { parseBackup, serializeBackup } from "@/util/backup";
import { annotationsStore, importAnnotations } from "@/util/storage";
import { useRef, useState } from "react";

// Firefox closes the popup as soon as a file picker opens, which would abort the import,
// so we have to open a new tab first, which the app recognizes by this hash
export const SETTINGS_HASH = "#settings";
const needsTab = import.meta.env.FIREFOX && location.hash !== SETTINGS_HASH;

export function BackupSection() {
    const fileInput = useRef<HTMLInputElement>(null);
    const [status, setStatus] = useState<{ message: string; isError?: boolean } | null>(null);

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

    function chooseFile() {
        if (needsTab) {
            browser.tabs.create({ url: browser.runtime.getURL("/popup.html") + SETTINGS_HASH });
            window.close();
            return;
        }
        fileInput.current?.click();
    }

    async function importFile(event: React.ChangeEvent<HTMLInputElement>) {
        const input = event.target;
        const file = input.files?.[0];
        if (!file) return;

        try {
            const { annotations, skipped } = parseBackup(await file.text());
            const { added, updated, unchanged } = await importAnnotations(annotations);

            const parts = [`${added} added`, `${updated} updated`, `${unchanged} unchanged`];
            if (skipped > 0) parts.push(`${skipped} invalid, skipped`);
            setStatus({ message: `Import finished: ${parts.join(", ")}.` });
        } catch (error) {
            setStatus({ message: error instanceof Error ? error.message : "Import failed.", isError: true });
        } finally {
            // Otherwise choosing the same file again wouldn't fire a change event
            input.value = "";
        }
    }

    return (
        <section className="field backup">
            <h2 className="field__label">Backup</h2>
            <div className="backup__actions">
                <button type="button" className="btn" onClick={exportFile}>
                    Export JSON
                </button>
                <button type="button" className="btn" onClick={chooseFile}>
                    Import JSON
                </button>
                <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={importFile} />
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
