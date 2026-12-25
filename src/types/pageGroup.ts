import type { Annotation } from "./annotation";

export interface PageGroup {
    url: string;
    // Title and favicon as of the latest annotation, since both can change between visits
    title: string;
    favicon?: string;
    annotations: Annotation[];
    // = createdAt of the latest annotation
    lastSaved: number;
}
