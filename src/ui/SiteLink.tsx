interface Props {
    url: string;
    children: React.ReactNode;
}

// The only part of a row that leaves the popup and opens the website
export function SiteLink({ url, children }: Props) {
    function open(event: React.MouseEvent<HTMLAnchorElement>) {
        // Let modifier-clicks and middle-clicks behave the way the browser expects
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        browser.tabs.create({ url });
        window.close();
    }

    return (
        <span className="row__source">
            <a className="row__source-text" href={url} title={url} onClick={open}>
                {children}
            </a>
        </span>
    );
}
