import type { Annotation } from "@/types/annotation";
import { formatDate } from "@/util/annotations";
import { removeAnnotation, saveNote } from "@/util/storage";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { DeleteButton } from "./DeleteButton";
import { FavoriteButton } from "./FavoriteButton";
import { BackIcon } from "./icons";

interface Props {
    /** Every annotation saved on this exact URL, in display order. */
    annotations: Annotation[];
    /** Which one opens expanded. Without it all start collapsed, unless there is only one. */
    initialId?: string;
    onBack?: () => void;
    title?: string;
}

export function AnnotationView({ annotations, initialId, onBack, title }: Props) {
    const [activeId, setActiveId] = useState<string | null>(
        initialId ?? (annotations.length === 1 ? annotations[0]!.id : null),
    );
    const cards = useRef(new Map<string, HTMLLIElement>());
    const isFirstPaint = useRef(true);

    const activeIndex = annotations.findIndex(annotation => annotation.id === activeId);

    useEffect(() => {
        const firstPaint = isFirstPaint.current;
        isFirstPaint.current = false;

        const card = cards.current.get(activeId ?? "");
        if (!card) return;

        // Jump on open, glide on every selection after that.
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        card.scrollIntoView({
            behavior: firstPaint || reduced ? "auto" : "smooth",
            block: "start",
        });
    }, [activeId]);

    function closeOnOutsideClick(event: React.MouseEvent<HTMLDivElement>) {
        const active = annotations[activeIndex];
        if (!active) return;
        if ((event.target as Element).closest(".card, button")) return;

        // Dragging a text selection out of the card also ends in a click out here
        if (window.getSelection()?.isCollapsed === false) return;

        // Don't throw away a note that has unsaved changes
        const field = cards.current.get(active.id)?.querySelector("textarea");
        if (field && field.value !== active.note) return;

        setActiveId(null);
    }

    if (annotations.length === 0) return null;

    return (
        <div className="annot" onClick={closeOnOutsideClick}>
            {(onBack || title) && (
                <header className="annot__head">
                    {onBack && (
                        <button type="button" className="iconbtn" aria-label="Back" onClick={onBack}>
                            <BackIcon />
                        </button>
                    )}
                    {title && <h1 className="annot__title">{title}</h1>}
                    {annotations.length > 1 && (
                        <span className="annot__count">
                            {activeIndex === -1 ? annotations.length : `${activeIndex + 1}/${annotations.length}`}
                        </span>
                    )}
                </header>
            )}

            <div className="annot__scroll">
                <ol className="stack">
                    {annotations.map(annotation => (
                        <li
                            key={annotation.id}
                            className="stack__item"
                            ref={node => {
                                if (node) cards.current.set(annotation.id, node);
                                else cards.current.delete(annotation.id);
                            }}
                        >
                            {annotation.id === activeId ? (
                                <article className="card">
                                    <Excerpt annotation={annotation} />
                                    <NoteField id={annotation.id} note={annotation.note} />
                                    <div className="card__meta">
                                        <time dateTime={new Date(annotation.createdAt).toISOString()}>
                                            {formatDate(annotation.createdAt)}
                                        </time>
                                        <div className="stack__actions">
                                            <DeleteButton
                                                label="Delete annotation"
                                                onDelete={() => removeAnnotation(annotation.id)}
                                            />
                                            <FavoriteButton annotation={annotation} />
                                        </div>
                                    </div>
                                </article>
                            ) : (
                                <>
                                    <Teaser annotation={annotation} onSelect={() => setActiveId(annotation.id)} />
                                    <div className="stack__actions">
                                        <DeleteButton
                                            label="Delete annotation"
                                            onDelete={() => removeAnnotation(annotation.id)}
                                        />
                                        <FavoriteButton annotation={annotation} />
                                    </div>
                                </>
                            )}
                        </li>
                    ))}
                </ol>
            </div>
        </div>
    );
}

function Excerpt({ annotation }: { annotation: Annotation }) {
    const { before, after } = annotation.surrounding_text ?? {};

    return (
        <blockquote className="excerpt">
            {before && <span className="excerpt__context">…{before}</span>}
            <span className="mark">{annotation.annotated_text}</span>
            {after && <span className="excerpt__context">{after}…</span>}
        </blockquote>
    );
}

function Teaser({ annotation, onSelect }: { annotation: Annotation; onSelect: () => void }) {
    return (
        <button type="button" className="teaser" onClick={onSelect}>
            <span className="teaser__dots">…</span>
            <span className="teaser__text">{annotation.annotated_text}</span>
            {annotation.note && <span className="teaser__note">{annotation.note}</span>}
            <span className="teaser__dots">…</span>
        </button>
    );
}

function NoteField({ id, note }: { id: string; note: string }) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState(note);
    const [saving, setSaving] = useState(false);
    const field = useRef<HTMLTextAreaElement>(null);
    // Escape unmounts the textarea, and React may still fire blur on the way out

    useEffect(() => setDraft(note), [note]);

    useLayoutEffect(() => {
        const element = field.current;
        if (!element) return;

        element.style.height = "auto";
        element.style.height = `${element.scrollHeight}px`;
    }, [draft, editing]);

    useEffect(() => {
        if (!editing) return;
        const element = field.current;
        element?.focus();
        element?.setSelectionRange(element.value.length, element.value.length);
    }, [editing]);

    async function save() {
        setSaving(true);
        await saveNote(id, draft.trim());
        setEditing(false);
        setSaving(false);
    }

    function cancel() {
        setDraft(note);
        setEditing(false);
    }

    if (!editing) {
        return (
            <button type="button" className={`note${note ? "" : " note--empty"}`} onClick={() => setEditing(true)}>
                {note || "Add note"}
            </button>
        );
    }

    return (
        <>
            <textarea
                ref={field}
                className="note note--editing"
                value={draft}
                rows={1}
                placeholder="Add a note"
                onChange={event => setDraft(event.target.value)}
                onKeyDown={event => {
                    if (event.key === "Escape") {
                        event.preventDefault();
                        cancel();
                    }
                }}
            />
            <div className="editor__actions">
                <button type="button" className="btn" onClick={cancel}>
                    Cancel
                </button>
                <button type="button" className="btn" onClick={save} disabled={saving}>
                    {saving ? "Saving" : "Save note"}
                </button>
            </div>
        </>
    );
}
