import type { Annotation } from "@/types/annotation";

const FORMAT = "annotabene";
const VERSION = 1;

export interface MergeResult {
    annotations: Annotation[];
    added: number;
    updated: number;
    unchanged: number;
}

export function serializeBackup(annotations: Annotation[]): string {
    return JSON.stringify({ format: FORMAT, version: VERSION, exportedAt: Date.now(), annotations }, null, 2);
}

export function parseBackup(text: string): { annotations: Annotation[]; skipped: number } {
    let backup: any;
    try {
        backup = JSON.parse(text);
    } catch {
        throw new Error("This file isn't valid JSON.");
    }

    if (backup?.format !== FORMAT || !Array.isArray(backup.annotations)) {
        throw new Error("This file isn't an annotabene export.");
    }
    if (typeof backup.version !== "number" || backup.version > VERSION) {
        throw new Error("This file was exported by a newer version of annotabene.");
    }

    const entries: unknown[] = backup.annotations;
    const annotations = entries.map(toAnnotation).filter(annotation => annotation !== null);
    return { annotations, skipped: entries.length - annotations.length };
}

export function mergeAnnotations(current: Annotation[], incoming: Annotation[]): MergeResult {
    const merged = new Map(current.map(annotation => [annotation.id, annotation]));
    let added = 0;
    let updated = 0;

    for (const annotation of incoming) {
        const existing = merged.get(annotation.id);
        if (existing && existing.updatedAt >= annotation.updatedAt) continue;

        merged.set(annotation.id, annotation);
        if (existing) updated++;
        else added++;
    }

    return { annotations: [...merged.values()], added, updated, unchanged: incoming.length - added - updated };
}

function toAnnotation(entry: any): Annotation | null {
    if (typeof entry !== "object" || entry === null) return null;

    const { id, url, website_title, annotated_text, surrounding_text, note, favicon, favorite, createdAt, updatedAt } =
        entry;
    if (typeof id !== "string" || !id) return null;
    if (typeof annotated_text !== "string") return null;
    if (!isWebUrl(url) || !isTimestamp(createdAt)) return null;

    return {
        id,
        url,
        annotated_text,
        createdAt,
        updatedAt: isTimestamp(updatedAt) ? updatedAt : createdAt,
        website_title: typeof website_title === "string" ? website_title : "",
        note: typeof note === "string" ? note : "",
        ...(typeof surrounding_text?.before === "string" &&
            typeof surrounding_text.after === "string" && {
                surrounding_text: { before: surrounding_text.before, after: surrounding_text.after },
            }),
        ...(typeof favicon === "string" && { favicon }),
        ...(typeof favorite === "boolean" && { favorite }),
    };
}

function isWebUrl(value: unknown): value is string {
    if (typeof value !== "string") return false;
    try {
        return ["http:", "https:", "file:"].includes(new URL(value).protocol);
    } catch {
        return false;
    }
}

function isTimestamp(value: unknown): value is number {
    return typeof value === "number" && !Number.isNaN(new Date(value).getTime());
}
