import type { Annotation } from "@/types/annotation";
import { openPageNoteEditor } from "@/ui/pageNoteEditor";
import { removeAnnotation, saveNote, setFavorite } from "@/util/storage";
import { surroundingText } from "@/util/surroundingText";
import { themeStore } from "@/util/theme";

// Injected into the page by the background script, which stores the annotation returned here.
// The note is optional and gets added to it once the user has written one.
export default defineUnlistedScript((): Annotation | undefined => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
    const range = selection.getRangeAt(0);

    const now = Date.now();
    const annotation: Annotation = {
        url: pageUrl(),
        annotated_text: range.toString(),
        surrounding_text: surroundingText(range),
        createdAt: now,
        updatedAt: now,
        id: Math.random().toString(36),
        website_title: document.title,
        note: "",
    };

    const anchor = Array.from(range.getClientRects()).at(-1) ?? range.getBoundingClientRect();
    themeStore.getValue().then(theme =>
        openPageNoteEditor({
            anchor,
            theme,
            onSave: note => saveNote(annotation.id, note),
            onFavorite: favorite => setFavorite(annotation.id, favorite),
            onDelete: () => removeAnnotation(annotation.id),
        }),
    );

    return annotation;
});

function pageUrl() {
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
    if (canonical) return canonical;

    const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.content;
    if (ogUrl) {
        try {
            return new URL(ogUrl, location.href).href;
        } catch {
            // malformed og:url, keep location.href
        }
    }
    return location.href;
}
