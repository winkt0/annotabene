import type { Annotation } from "@/types/annotation";
import { AnnotationRow } from "@/ui/AnnotationRow";
import { AnnotationView } from "@/ui/AnnotationView";
import { DomainGroupRow } from "@/ui/DomainGroupRow";
import { ClearIcon, SearchIcon, SlidersIcon } from "@/ui/icons";
import { IMPORT_HASH, ImportView } from "@/ui/ImportView";
import { PageRow } from "@/ui/PageRow";
import { SettingsView } from "@/ui/SettingsView";
import { getByUrl, groupByDomain, groupByUrl, searchAnnotations, sortAnnotations } from "@/util/annotations";
import { useAnnotations } from "@/util/storage";
import { useThemeSettings } from "@/util/theme";
import { useMemo, useState } from "react";
import "./style.css";

const VIEWS = ["all", "by-website", "favorites"] as const;
type View = (typeof VIEWS)[number];

// The page open in AnnotationView, and the annotation to expand there, if a specific one was clicked
type OpenPage = { url: string; annotationId?: string };

export default function App() {
    const { annotations, loading } = useAnnotations();
    const [query, setQuery] = useState("");
    const [view, setView] = useState<View>("all");
    const [openPage, setOpenPage] = useState<OpenPage | null>(null);

    const { themeSettings, isDark, update } = useThemeSettings();
    const [showSettings, setShowSettings] = useState(false);

    const matches = useMemo(() => sortAnnotations(searchAnnotations(annotations, query)), [annotations, query]);
    const groups = useMemo(() => groupByDomain(matches), [matches]);
    const pages = useMemo(() => groupByUrl(matches), [matches]);
    const favorites = useMemo(() => matches.filter(annotation => annotation.favorite), [matches]);
    const searching = query.trim().length > 0;

    const pageAnnotations = openPage ? getByUrl(annotations, openPage.url) : [];

    const showPage = (url: string) => setOpenPage({ url });
    const showAnnotation = ({ url, id }: Annotation) => setOpenPage({ url, annotationId: id });

    if (location.hash === IMPORT_HASH) return <ImportView />;

    return (
        <div className="popup">
            {showSettings ? (
                <SettingsView
                    themeSettings={themeSettings}
                    isDark={isDark}
                    onUpdate={update}
                    onBack={() => setShowSettings(false)}
                />
            ) : openPage && pageAnnotations.length > 0 ? (
                <AnnotationView
                    annotations={pageAnnotations}
                    initialId={openPage.annotationId}
                    onBack={() => setOpenPage(null)}
                    title={pageAnnotations.at(-1)?.website_title}
                ></AnnotationView>
            ) : (
                <>
                    <header className="topbar">
                        <div className="search">
                            <span className="search__icon">
                                <SearchIcon />
                            </span>
                            <input
                                name="search"
                                className="search__input"
                                type="search"
                                value={query}
                                placeholder="Search annotations, notes, dates"
                                onChange={event => setQuery(event.target.value)}
                            />
                            {query && (
                                <button
                                    type="button"
                                    className="search__clear"
                                    aria-label="Clear search"
                                    onClick={() => setQuery("")}
                                >
                                    <ClearIcon />
                                </button>
                            )}
                        </div>

                        <div className="topbar__row">
                            <nav
                                className="tabs"
                                style={{ "--active": VIEWS.indexOf(view) } as React.CSSProperties}
                            >
                                <span className="tabs__pill" aria-hidden="true" />
                                <button
                                    type="button"
                                    className={`tabs__tab${view === "all" ? " is-active" : ""}`}
                                    onClick={() => setView("all")}
                                >
                                    All
                                    <span className="tabs__count">{searching ? matches.length : pages.length}</span>
                                </button>
                                <button
                                    type="button"
                                    className={`tabs__tab${view === "by-website" ? " is-active" : ""}`}
                                    onClick={() => setView("by-website")}
                                >
                                    By site
                                    <span className="tabs__count">{groups.length}</span>
                                </button>
                                <button
                                    type="button"
                                    className={`tabs__tab${view === "favorites" ? " is-active" : ""}`}
                                    onClick={() => setView("favorites")}
                                >
                                    Favorites
                                    <span className="tabs__count">{favorites.length}</span>
                                </button>
                            </nav>

                            <button
                                type="button"
                                className="iconbtn"
                                aria-label="Settings"
                                onClick={() => setShowSettings(true)}
                            >
                                <SlidersIcon />
                            </button>
                        </div>
                    </header>

                    <main className="list">
                        {loading ? null : (view === "favorites" ? favorites : matches).length === 0 ? (
                            <Empty searching={searching} favorites={view === "favorites"} />
                        ) : view === "favorites" ? (
                            <ul className="list__items">
                                {favorites.map(annotation => (
                                    <AnnotationRow
                                        key={annotation.id}
                                        annotation={annotation}
                                        quoteFirst
                                        openAnnotation={showAnnotation}
                                    />
                                ))}
                            </ul>
                        ) : view === "all" ? (
                            <ul className="list__items">
                                {searching
                                    ? matches.map(annotation => (
                                          <AnnotationRow
                                              key={annotation.id}
                                              annotation={annotation}
                                              openAnnotation={showAnnotation}
                                          />
                                      ))
                                    : pages.map(page => <PageRow key={page.url} page={page} openPage={showPage} />)}
                            </ul>
                        ) : (
                            <ul className="list__items">
                                {groups.map(group => (
                                    <DomainGroupRow
                                        key={group.domain}
                                        group={group}
                                        searching={searching}
                                        openPage={showPage}
                                        openAnnotation={showAnnotation}
                                    />
                                ))}
                            </ul>
                        )}
                    </main>
                </>
            )}
        </div>
    );
}

function Empty({ searching, favorites }: { searching: boolean; favorites: boolean }) {
    let message = "Annotate a page to start your collection. Your annotations will show up here.";
    if (searching) message = "No Results";
    else if (favorites) message = "Star an annotation to add it to your favorites. They will show up here.";

    return <p className="empty">{message}</p>;
}
