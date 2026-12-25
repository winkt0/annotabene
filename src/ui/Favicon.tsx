interface Props {
    src?: string;
    host: string;
}

export function Favicon({ src, host }: Props) {
    if (src) {
        return <img className="row__icon" src={src} alt="" width={16} height={16} />;
    }
    return (
        <span className="row__icon row__icon--letter" aria-hidden="true">
            {host.charAt(0).toUpperCase()}
        </span>
    );
}
