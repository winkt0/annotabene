import { storage } from "#imports";
import { type Annotation } from "@/types/annotation";

export default defineBackground(() => {
    browser.runtime.onInstalled.addListener(() => {
        browser.contextMenus.create({
            id: "annotate",
            title: "annotate text",
            contexts: ["selection"],
        });
    });

    browser.contextMenus.onClicked.addListener(async (info, tab) => {
        if (info.menuItemId !== "annotate" || !tab?.id) return;
        const color = "#e11d48";
        const [injection] = await browser.scripting.executeScript({
            target: { tabId: tab.id },
            func: annotateSelection,
            args: [color, tab],
        });
        const annotation = injection?.result as Annotation | undefined;
        if (!annotation) return;
        storage
            .getItem<Annotation[]>(`local:annotabene:annotations`, {
                fallback: [],
            })
            .then(list => {
                list.push(annotation);
                storage.setItem<Annotation[]>(`local:annotabene:annotations`, list);
            });
    });

    function annotateSelection(color: string, tab: globalThis.Browser.tabs.Tab | undefined): Annotation | undefined {
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
        const range = selection.getRangeAt(0);
        // Both survive extractContents(), which only moves the selected part out of them
        const startBlock = blockOf(range.startContainer);
        const endBlock = blockOf(range.endContainer);
        const span = document.createElement("span");
        span.style.color = color;
        span.appendChild(range.extractContents());
        range.insertNode(span);
        selection.removeAllRanges();

        // Can't access the document object outside this function, so for now we'll get the current URL here
        const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
        const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.content;

        let url = location.href;
        if (canonical) {
            url = canonical;
        } else if (ogUrl) {
            try {
                url = new URL(ogUrl, location.href).href;
            } catch {
                // malformed og:url, keep location.href
            }
        }
        const favIconUrl = tab?.favIconUrl;
        const now = Date.now();
        const annotation: Annotation = {
            url,
            annotated_text: range.toString(),
            surrounding_text: { before: textBefore(span, startBlock), after: textAfter(span, endBlock) },
            createdAt: now,
            updatedAt: now,
            favicon: favIconUrl,
            id: Math.random().toString(36),
            website_title: document.title,
            note: "",
        };
        return annotation;

        // The helpers have to live in here, because only this function gets injected into the page

        function textBefore(span: Element, block: Element | null) {
            const text = collectText(span, block, "previousNode");
            if (text.length <= 120) return text.trimStart();
            // Don't start in the middle of a word
            return text.slice(-120).replace(/^\S{0,20}\s/, "");
        }

        function textAfter(span: Element, block: Element | null) {
            let last: Node = span;
            while (last.lastChild) last = last.lastChild;
            const text = collectText(last, block, "nextNode");
            if (text.length <= 120) return text.trimEnd();
            return text.slice(0, 120).replace(/\s\S{0,20}$/, "");
        }

        // Walks away from `from` until there is enough visible text, across paragraphs if necessary
        function collectText(from: Node, block: Element | null, step: "previousNode" | "nextNode") {
            const ignored = "script, style, noscript, template, textarea, select, button, nav, aside";
            const walker = document.createTreeWalker(
                document.body,
                NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
                node => {
                    if (!(node instanceof Element)) return NodeFilter.FILTER_ACCEPT;
                    if (node.matches(ignored) || !node.checkVisibility({ visibilityProperty: true })) {
                        return NodeFilter.FILTER_REJECT;
                    }
                    return node.matches("br") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
                },
            );
            walker.currentNode = from;

            let text = "";
            while (text.length <= 120 && walker[step]()) {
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

        function blockOf(node: Node) {
            let element = node instanceof Element ? node : node.parentElement;
            while (element && /^(inline|contents)/.test(getComputedStyle(element).display)) {
                element = element.parentElement;
            }
            return element;
        }
    }
});
