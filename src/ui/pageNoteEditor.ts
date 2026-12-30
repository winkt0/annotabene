import { buildStyleVariables, paletteById, type ThemeSettings } from "@/util/theme";
import { STAR_PATH } from "./starPath";

interface Options {
    // Where the annotated text is, in viewport coordinates
    anchor: DOMRect;
    theme: ThemeSettings;
    onSave: (note: string) => Promise<void>;
    onFavorite: (favorite: boolean) => Promise<void>;
    onDelete: () => Promise<void>;
}

const GAP = 8;

// Shows a small editor below the annotated text, inside the web page itself.
// It's plain DOM in a shadow root, so neither side's styles can affect the other.
export function openPageNoteEditor({ anchor, theme, onSave, onFavorite, onDelete }: Options) {
    const host = document.createElement("div");
    host.style.cssText =
        "all: initial !important; display: block !important; position: absolute !important; z-index: 2147483647 !important;";
    const root = host.attachShadow({ mode: "closed" });

    const style = document.createElement("style");
    style.textContent = CSS;

    const card = document.createElement("div");
    card.className = "card";
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-label", "Add a note to your annotation");

    const field = document.createElement("textarea");
    field.rows = 1;
    field.placeholder = "Add a note…";
    field.setAttribute("aria-label", "Note");

    const footer = document.createElement("div");
    footer.className = "footer";
    const hint = document.createElement("span");
    hint.setAttribute("role", "status");
    hint.textContent = "Esc to skip";
    const favoriteButton = document.createElement("button");
    favoriteButton.type = "button";
    favoriteButton.className = "favorite";
    favoriteButton.setAttribute("aria-label", "Favorite");
    favoriteButton.append(starIcon());
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete";
    deleteButton.textContent = "Delete";
    deleteButton.title = "Delete this annotation";
    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.textContent = "Save";
    saveButton.title = "Enter";

    footer.append(hint, favoriteButton, deleteButton, saveButton);
    card.append(field, footer);
    root.append(style, card);

    const dark =
        theme.appearance === "system"
            ? window.matchMedia("(prefers-color-scheme: dark)").matches
            : theme.appearance === "dark";
    for (const [name, value] of Object.entries(buildStyleVariables(paletteById(theme.paletteId), dark))) {
        card.style.setProperty(name, value);
    }
    card.style.colorScheme = dark ? "dark" : "light";

    let busy = false;
    let favorite = false;
    let savedFavorite = false;
    let favoriteSaves = Promise.resolve();
    showFavorite();

    function close() {
        window.removeEventListener("pointerdown", onOutsidePointer, true);
        host.remove();
    }

    function save() {
        const note = field.value.trim();
        if (!note) return close();
        run(() => onSave(note), "Couldn't save the note");
    }

    async function run(action: () => Promise<void>, errorMessage: string) {
        if (busy) return;
        busy = true;
        try {
            // Every change rewrites the whole list, so overlapping ones could undo each other
            await favoriteSaves;
            await action();
            close();
        } catch {
            // Most likely the extension was reloaded or updated while the page stayed open
            hint.textContent = errorMessage;
            hint.className = "error";
            busy = false;
        }
    }

    // Saved right away, so it sticks even if the note is skipped
    function toggleFavorite() {
        if (busy) return;
        favorite = !favorite;
        showFavorite();

        const target = favorite;
        favoriteSaves = favoriteSaves.then(async () => {
            try {
                await onFavorite(target);
                savedFavorite = target;
            } catch {
                favorite = savedFavorite;
                showFavorite();
                hint.textContent = "Couldn't save the favorite";
                hint.className = "error";
            }
        });
    }

    function showFavorite() {
        favoriteButton.setAttribute("aria-pressed", String(favorite));
        favoriteButton.title = favorite ? "Remove from favorites" : "Add to favorites";
    }

    function onOutsidePointer(event: PointerEvent) {
        if (!event.composedPath().includes(host)) save();
    }

    function resize() {
        field.style.height = "auto";
        field.style.height = `${field.scrollHeight}px`;
    }

    field.addEventListener("input", resize);
    host.addEventListener("keydown", event => {
        if (event.isComposing) return;
        if (event.key === "Escape") close();
        else if (event.key === "Enter" && !event.shiftKey && root.activeElement === field) {
            event.preventDefault();
            save();
        }
    });
    // Typing a note must not trigger the page's own keyboard shortcuts
    for (const type of ["keydown", "keyup", "keypress"]) {
        host.addEventListener(type, event => event.stopPropagation());
    }
    saveButton.addEventListener("click", save);
    favoriteButton.addEventListener("click", toggleFavorite);
    // Keeps the cursor in the note, so Enter still saves it
    favoriteButton.addEventListener("mousedown", event => event.preventDefault());
    deleteButton.addEventListener("click", () => run(onDelete, "Couldn't delete it"));
    window.addEventListener("pointerdown", onOutsidePointer, true);

    document.documentElement.append(host);
    resize();
    place(host, card, anchor);
    field.focus({ preventScroll: true });
}

// Built node by node, because pages can forbid innerHTML through Trusted Types
function starIcon() {
    const namespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(namespace, "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(namespace, "path");
    path.setAttribute("d", STAR_PATH);
    svg.append(path);
    return svg;
}

function place(host: HTMLElement, card: HTMLElement, anchor: DOMRect) {
    const { offsetWidth: width, offsetHeight: height } = card;
    const { clientWidth, clientHeight } = document.documentElement;
    const viewportHeight = Math.min(clientHeight, window.innerHeight) || window.innerHeight;

    const fitsBelow = anchor.bottom + GAP + height <= viewportHeight;
    const y = fitsBelow ? anchor.bottom + GAP : anchor.top - GAP - height;
    const left = clamp(anchor.left, GAP, clientWidth - width - GAP);
    const top = clamp(y, GAP, viewportHeight - height - GAP);

    // Measured instead of adding the scroll position, because <html> may be positioned itself
    moveTo(host, 0, 0);
    const origin = host.getBoundingClientRect();
    moveTo(host, left - origin.left, top - origin.top);
}

function moveTo(host: HTMLElement, left: number, top: number) {
    // Has to be important to win over the host's "all: initial"
    host.style.setProperty("left", `${left}px`, "important");
    host.style.setProperty("top", `${top}px`, "important");
}

function clamp(value: number, min: number, max: number) {
    return Math.max(min, Math.min(value, max));
}

const CSS = `
.card {
    box-sizing: border-box;
    width: 264px;
    padding: 10px 10px 8px 12px;
    border: 1px solid var(--rule-strong);
    border-radius: 12px;
    background: var(--sheet);
    color: var(--ink);
    box-shadow: 0 1px 2px rgb(0 0 0 / 0.06), 0 12px 32px -8px rgb(0 0 0 / 0.28);
    font: 13px/1.45 ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    animation: appear 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes appear {
    from {
        opacity: 0;
        transform: translateY(-4px) scale(0.98);
    }
}

textarea {
    display: block;
    box-sizing: border-box;
    width: 100%;
    max-height: 120px;
    margin: 0;
    padding: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: inherit;
    caret-color: var(--accent);
    font: inherit;
    resize: none;
    scrollbar-width: thin;
}

textarea::placeholder {
    color: var(--ink-3);
    opacity: 1;
}

.footer {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-top: 8px;
    color: var(--ink-3);
    font-size: 11px;
}

.footer span {
    flex: 1;
}

.footer .error {
    color: #d1435b;
}

button {
    height: 24px;
    padding: 0 10px;
    border: 0;
    border-radius: 7px;
    background: var(--accent);
    color: var(--on-accent);
    font: inherit;
    font-weight: 500;
    cursor: pointer;
}

button:hover {
    filter: brightness(1.08);
}

button.delete {
    background: transparent;
    color: var(--ink-2);
}

button.delete:hover {
    background: var(--rule);
    color: #d1435b;
    filter: none;
}

button.favorite {
    display: grid;
    place-items: center;
    width: 24px;
    padding: 0;
    background: transparent;
    color: var(--ink-2);
}

button.favorite:hover {
    background: var(--rule);
    filter: none;
}

button.favorite[aria-pressed="true"] {
    color: var(--accent);
}

.favorite svg {
    width: 15px;
    height: 15px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.2;
    stroke-linejoin: round;
}

.favorite[aria-pressed="true"] svg {
    fill: currentColor;
}

button:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
    .card {
        animation: none;
    }
}
`;
