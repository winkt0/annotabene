import { STAR_PATH } from "./starPath";

export function SearchIcon() {
    return (
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="7" cy="7" r="4.25" stroke="currentColor" strokeWidth="1.4" />
            <path d="M10.2 10.2 13.5 13.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
    );
}

export function ClearIcon() {
    return (
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
                d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
            />
        </svg>
    );
}

export function ChevronIcon() {
    return (
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
                d="M6 3.5 10.5 8 6 12.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function SlidersIcon() {
    return (
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
                d="M2.5 5h2.2M7.9 5h5.6M2.5 11h5.6M11.3 11h2.2"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
            />
            <circle cx="6.3" cy="5" r="1.6" stroke="currentColor" strokeWidth="1.4" />
            <circle cx="9.7" cy="11" r="1.6" stroke="currentColor" strokeWidth="1.4" />
        </svg>
    );
}

export function BackIcon() {
    return (
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
                d="M10 3.5 5.5 8l4.5 4.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function CheckIcon() {
    return (
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
                d="M3.5 8.5 6.3 11.3 12.5 5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export function TrashIcon() {
    return (
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
                d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5M7 7v3.5M9 7v3.5"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

// Outlined by default, CSS fills it in for favorites
export function StarIcon() {
    return (
        <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d={STAR_PATH} stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
    );
}
