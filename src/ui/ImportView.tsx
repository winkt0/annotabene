import { importFile, type ImportStatus } from "@/util/importFile";
import { useRef, useState } from "react";

// Firefox closes the popup as soon as a file picker opens, which would abort the import.
// So there, importing happens in a tab of its own, which the app recognizes by this hash.
export const IMPORT_HASH = "#import";

export function openImportTab() {
    browser.tabs.create({ url: browser.runtime.getURL("/popup.html") + IMPORT_HASH });
    window.close();
}

export function ImportView() {
    const fileInput = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);
    const [status, setStatus] = useState<ImportStatus | null>(null);
    const done = status !== null && !status.isError;

    async function handleFile(file: File | undefined) {
        if (file) setStatus(await importFile(file));
    }

    async function closeTab() {
        const tab = await browser.tabs.getCurrent();
        if (tab?.id !== undefined) await browser.tabs.remove(tab.id);
    }

    return (
        // The whole page accepts the file, since dropping it next to a smaller target would make the browser open it
        <main
            className="importer"
            onDragOver={event => {
                event.preventDefault();
                setDragging(true);
            }}
            onDragLeave={event => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
            }}
            onDrop={event => {
                event.preventDefault();
                setDragging(false);
                handleFile(event.dataTransfer.files[0]);
            }}
        >
            <div className={`importer__panel${dragging ? " is-dragging" : ""}`}>
                <h1 className="importer__title">Import annotations</h1>
                <p className="importer__hint">
                    Choose a JSON file you exported from annotabene, or drop it here. Importing adds to your
                    annotations. If one exists in both, the latest edit is kept.
                </p>

                <div className="importer__actions">
                    <button
                        type="button"
                        className={`btn importer__btn${done ? "" : " btn--primary"}`}
                        onClick={() => fileInput.current?.click()}
                    >
                        {done ? "Choose another file" : "Choose file"}
                    </button>
                    {done && (
                        <button type="button" className="btn btn--primary importer__btn" onClick={closeTab}>
                            Close tab
                        </button>
                    )}
                </div>
                <input
                    ref={fileInput}
                    type="file"
                    accept=".json,application/json"
                    hidden
                    onChange={async event => {
                        const input = event.target;
                        await handleFile(input.files?.[0]);
                        // Otherwise choosing the same file again wouldn't fire a change event
                        input.value = "";
                    }}
                />

                <p className={`importer__status${status?.isError ? " backup__status--error" : ""}`} role="status">
                    {status?.message}
                </p>
            </div>
        </main>
    );
}
