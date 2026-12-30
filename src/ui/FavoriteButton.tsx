import type { Annotation } from "@/types/annotation";
import { setFavorite } from "@/util/storage";
import { StarIcon } from "./icons";

export function FavoriteButton({ annotation }: { annotation: Annotation }) {
    const favorite = annotation.favorite ?? false;

    return (
        <button
            type="button"
            className={`favorite${favorite ? " is-favorite" : ""}`}
            title={favorite ? "Remove from favorites" : "Add to favorites"}
            aria-label="Favorite"
            aria-pressed={favorite}
            onClick={() => setFavorite(annotation.id, !favorite)}
        >
            <StarIcon />
        </button>
    );
}
