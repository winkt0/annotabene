import type { PageGroup } from "@/types/pageGroup";
import { displayUrl, formatDate, hostOf } from "@/util/annotations";
import { Favicon } from "./Favicon";
import { SiteLink } from "./SiteLink";

interface Props {
    page: PageGroup;
    openPage: (url: string) => void;
}

export function PageRow({ page, openPage }: Props) {
    const count = page.annotations.length;

    return (
        <li className="row">
            <div className="row__content">
                <Favicon src={page.favicon} host={hostOf(page.url)} />

                <div className="row__body">
                    <button type="button" className="row__title" onClick={() => openPage(page.url)}>
                        {page.title || displayUrl(page.url)}
                    </button>

                    <div className="row__meta">
                        <SiteLink url={page.url}>{displayUrl(page.url)}</SiteLink>
                    </div>

                    <div className="row__meta">
                        <span>
                            {count} {count === 1 ? "annotation" : "annotations"}
                        </span>
                        <time className="row__date" dateTime={new Date(page.lastSaved).toISOString()}>
                            {formatDate(page.lastSaved)}
                        </time>
                    </div>
                </div>
            </div>
        </li>
    );
}
