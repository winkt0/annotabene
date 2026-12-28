import { useState } from "react";
import { TrashIcon } from "./icons";

interface Props {
    label: string;
    onDelete: () => void;
}

// Asks for a second click, since deleting can't be undone. Moving away cancels.
export function DeleteButton({ label, onDelete }: Props) {
    const [confirming, setConfirming] = useState(false);
    const cancel = () => setConfirming(false);

    return (
        <button
            type="button"
            className={`delete${confirming ? " is-confirming" : ""}`}
            title={confirming ? undefined : label}
            aria-label={confirming ? `Confirm: ${label}` : label}
            onClick={() => (confirming ? onDelete() : setConfirming(true))}
            onMouseLeave={cancel}
            onBlur={cancel}
        >
            {confirming ? "Delete?" : <TrashIcon />}
        </button>
    );
}
