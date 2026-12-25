export type Annotation = {
    id: string;
    createdAt: number;
    updatedAt: number;
    url: string;
    website_title: string;
    annotated_text: string;
    surrounding_text?: string;
    note: string;
    favicon?: string;
};
