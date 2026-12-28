import type { Annotation } from "@/types/annotation";
import { addAnnotation } from "@/util/storage";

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
        const [injection] = await browser.scripting.executeScript({
            target: { tabId: tab.id },
            files: ["/annotate.js"],
        });
        const annotation = injection?.result as Annotation | undefined;
        if (!annotation) return;
        await addAnnotation({ ...annotation, favicon: tab.favIconUrl });
    });
});
