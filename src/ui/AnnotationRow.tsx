import type { Annotation } from "@/types/annotation";
import { formatDate, hostOf } from "@/util/annotations";
import { Favicon } from "./Favicon";
import { FavoriteButton } from "./FavoriteButton";
import { SiteLink } from "./SiteLink";

interface Props {
    annotation: Annotation;
    // Hide the host line when the row already sits inside a domain group.
    showHost?: boolean;
    // Lead with the annotated text instead of the note
    quoteFirst?: boolean;
    openAnnotation: (annotation: Annotation) => void;
}

export function AnnotationRow({ annotation, showHost = true, quoteFirst = false, openAnnotation }: Props) {
    const host = hostOf(annotation.url);
    const title = annotation.website_title || host;

    return (
        <li className="row">
            <div className="row__content row__content--action">
                <Favicon src={annotation.favicon} host={host} />

                <div className="row__body">
                    {quoteFirst ? (
                        <>
                            <button
                                type="button"
                                className="row__title row__title--quote"
                                onClick={() => openAnnotation(annotation)}
                            >
                                <span className="row__quote">{annotation.annotated_text}</span>
                            </button>

                            {annotation.note && <span className="row__annotated_text">{annotation.note}</span>}
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                className={`row__title${annotation.note ? "" : " row__title--empty"}`}
                                onClick={() => openAnnotation(annotation)}
                            >
                                {annotation.note || "No note yet"}
                            </button>

                            <span className="row__annotated_text">{annotation.annotated_text}</span>
                        </>
                    )}

                    <div className="row__meta">
                        <SiteLink url={annotation.url}>{showHost ? `${host}: ${title}` : title}</SiteLink>
                        <time className="row__date" dateTime={new Date(annotation.createdAt).toISOString()}>
                            {formatDate(annotation.createdAt)}
                        </time>
                    </div>
                </div>

                <FavoriteButton annotation={annotation} />
            </div>
        </li>
    );
}
