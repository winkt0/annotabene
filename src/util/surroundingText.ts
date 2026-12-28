const MAX_LENGTH = 120;
const IGNORED = "script, style, noscript, template, textarea, select, button, nav, aside";

// The visible text right before and after the range, without words cut in half
export function surroundingText(range: Range): { before: string; after: string } {
    const before = textBefore(range.startContainer, range.startOffset);
    const after = textAfter(range.endContainer, range.endOffset);

    return {
        before: before.length <= MAX_LENGTH ? before.trimStart() : before.slice(-MAX_LENGTH).replace(/^\S{0,20}\s/, ""),
        after: after.length <= MAX_LENGTH ? after.trimEnd() : after.slice(0, MAX_LENGTH).replace(/\s\S{0,20}$/, ""),
    };
}

function textBefore(container: Node, offset: number) {
    const block = blockOf(container);
    if (container instanceof Text) return collect(container, container.data.slice(0, offset), block, "previousNode");

    const next = container.childNodes[offset];
    if (next) return collect(next, "", block, "previousNode");

    // The range starts behind everything in the container
    const last = deepestLast(container);
    return collect(last, last instanceof Text ? last.data : "", block, "previousNode");
}

function textAfter(container: Node, offset: number) {
    const block = blockOf(container);
    if (container instanceof Text) return collect(container, container.data.slice(offset), block, "nextNode");

    const previous = container.childNodes[offset - 1];
    if (previous) return collect(deepestLast(previous), "", block, "nextNode");

    // The range ends in front of everything in the container. If that is a paragraph (as when
    // triple-clicking the one above it), its text has to be separated from the selected text.
    return collect(container, "", container === block ? null : block, "nextNode");
}

// Walks away from `from` until there is enough visible text, across paragraphs if necessary
function collect(from: Node, text: string, block: Element | null, step: "previousNode" | "nextNode") {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, node => {
        if (!(node instanceof Element)) return NodeFilter.FILTER_ACCEPT;
        if (node.matches(IGNORED) || !node.checkVisibility({ visibilityProperty: true })) {
            return NodeFilter.FILTER_REJECT;
        }
        return node.matches("br") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    });
    walker.currentNode = from;

    text = text.replace(/\s+/g, " ");
    while (text.length <= MAX_LENGTH && walker[step]()) {
        const node = walker.currentNode;
        let piece = " "; // <br>
        if (node instanceof Text) {
            piece = node.data;
            // Neighbouring paragraphs have no whitespace between them in the DOM
            const nodeBlock = blockOf(node);
            if (nodeBlock !== block) piece = step === "nextNode" ? " " + piece : piece + " ";
            block = nodeBlock;
        }
        text = (step === "nextNode" ? text + piece : piece + text).replace(/\s+/g, " ");
    }
    return text;
}

function deepestLast(node: Node) {
    while (node.lastChild) node = node.lastChild;
    return node;
}

function blockOf(node: Node) {
    let element = node instanceof Element ? node : node.parentElement;
    while (element && /^(inline|contents)/.test(getComputedStyle(element).display)) {
        element = element.parentElement;
    }
    return element;
}
