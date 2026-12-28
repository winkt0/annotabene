import { parseBackup } from "./backup";
import { importAnnotations } from "./storage";

export interface ImportStatus {
    message: string;
    isError?: boolean;
}

// Never throws, the returned status is meant to be shown as is
export async function importFile(file: File): Promise<ImportStatus> {
    try {
        const { annotations, skipped } = parseBackup(await file.text());
        const { added, updated, unchanged } = await importAnnotations(annotations);

        const parts = [`${added} added`, `${updated} updated`, `${unchanged} unchanged`];
        if (skipped > 0) parts.push(`${skipped} invalid, skipped`);
        return { message: `Import finished: ${parts.join(", ")}.` };
    } catch (error) {
        return { message: error instanceof Error ? error.message : "Import failed.", isError: true };
    }
}
