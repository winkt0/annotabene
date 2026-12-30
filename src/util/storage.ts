import { storage } from "#imports";
import type { Annotation } from "@/types/annotation";
import { useEffect, useState } from "react";
import { mergeAnnotations, type MergeResult } from "./backup";

export const annotationsStore = storage.defineItem<Annotation[]>("local:annotabene:annotations", {
    fallback: [],
    version: 1,
});

export function useAnnotations() {
    const [annotations, setAnnotations] = useState<Annotation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        annotationsStore.getValue().then(value => {
            if (!active) return;
            setAnnotations(value ?? []);
            setLoading(false);
        });

        const unwatch = annotationsStore.watch(value => setAnnotations(value ?? []));

        return () => {
            active = false;
            unwatch();
        };
    }, []);

    return { annotations, loading };
}

export async function addAnnotation(annotation: Annotation) {
    const current = await annotationsStore.getValue();
    await annotationsStore.setValue([...current, annotation]);
}

export function saveNote(id: string, note: string) {
    return updateAnnotation(id, { note });
}

export function setFavorite(id: string, favorite: boolean) {
    return updateAnnotation(id, { favorite });
}

async function updateAnnotation(id: string, changes: Partial<Annotation>) {
    const current = await annotationsStore.getValue();
    await annotationsStore.setValue(
        current.map(annotation =>
            annotation.id === id ? { ...annotation, ...changes, updatedAt: Date.now() } : annotation,
        ),
    );
}

export async function removeAnnotation(id: string) {
    const current = await annotationsStore.getValue();
    await annotationsStore.setValue(current.filter(annotation => annotation.id !== id));
}

export async function importAnnotations(incoming: Annotation[]): Promise<MergeResult> {
    const result = mergeAnnotations(await annotationsStore.getValue(), incoming);
    await annotationsStore.setValue(result.annotations);
    return result;
}
