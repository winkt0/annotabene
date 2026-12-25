import type { Annotation } from "@/types/annotation";
import { formatDate, hostOf } from "@/util/annotations";
import { Favicon } from "./Favicon";
import { SiteLink } from "./SiteLink";

interface Props {
    annotation: Annotation;
    // Hide the host line when the row already sits inside a domain group.
    showHost?: boolean;
    openAnnotation: (annotation: Annotation) => void;
}

export function AnnotationRow({ annotation, showHost = true, openAnnotation }: Props) {
    const host = hostOf(annotation.url);
    const title = annotation.website_title || host;

    return (
        <li className="row">
            <div className="row__content">
                <Favicon src={annotation.favicon} host={host} />

                <div className="row__body">
                    <button
                        type="button"
                        className={`row__title${annotation.note ? "" : " row__title--empty"}`}
                        onClick={() => openAnnotation(annotation)}
                    >
                        {annotation.note || "No note yet"}
                    </button>

                    <span className="row__annotated_text">{annotation.annotated_text}</span>

                    <div className="row__meta">
                        <SiteLink url={annotation.url}>{showHost ? `${host}: ${title}` : title}</SiteLink>
                        <time className="row__date" dateTime={new Date(annotation.createdAt).toISOString()}>
                            {formatDate(annotation.createdAt)}
                        </time>
                    </div>
                </div>
            </div>
        </li>
    );
}
