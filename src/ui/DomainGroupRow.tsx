import type { Annotation } from "@/types/annotation";
import type { DomainGroup } from "@/types/domainGroup";
import { formatDate, groupByUrl } from "@/util/annotations";
import { useMemo, useState } from "react";
import { AnnotationRow } from "./AnnotationRow";
import { ChevronIcon } from "./icons";
import { PageRow } from "./PageRow";

interface Props {
    group: DomainGroup;
    // List the matching annotations themselves instead of the pages they are on if the user is searching
    searching: boolean;
    openPage: (url: string) => void;
    openAnnotation: (annotation: Annotation) => void;
}

export function DomainGroupRow({ group, searching, openPage, openAnnotation }: Props) {
    const [open, setOpen] = useState(false);
    const pages = useMemo(() => groupByUrl(group.annotations), [group.annotations]);

    const count = searching ? group.annotations.length : pages.length;
    const unit = searching ? "annotation" : "page";

    return (
        <li className={`group${open ? " is-open" : ""}`}>
            <button
                type="button"
                className="group__header"
                aria-expanded={open}
                onClick={() => setOpen(wasOpen => !wasOpen)}
            >
                <Folder />

                <span className="group__body">
                    <span className="group__domain">{group.domain}</span>
                    <span className="group__meta">
                        <span>
                            {count} {count === 1 ? unit : `${unit}s`}
                        </span>
                        <time dateTime={new Date(group.lastSaved).toISOString()}>{formatDate(group.lastSaved)}</time>
                    </span>
                </span>

                <span className="group__chevron">
                    <ChevronIcon />
                </span>
            </button>

            {open && (
                <ul className="group__items">
                    {searching
                        ? group.annotations.map(annotation => (
                              <AnnotationRow
                                  key={annotation.id}
                                  annotation={annotation}
                                  showHost={false}
                                  openAnnotation={openAnnotation}
                              />
                          ))
                        : pages.map(page => <PageRow key={page.url} page={page} openPage={openPage} />)}
                </ul>
            )}
        </li>
    );
}

function Folder() {
    return (
        <span className="folder" aria-hidden="true">
            <span className="folder__back">
                <span className="folder__tab" />
                <span className="folder__sheet folder__sheet--1" />
                <span className="folder__sheet folder__sheet--2" />
                <span className="folder__sheet folder__sheet--3" />
                <span className="folder__flap folder__flap--left" />
                <span className="folder__flap folder__flap--right" />
            </span>
        </span>
    );
}
