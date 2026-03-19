import { Star } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils/utils"

interface StarRatingProps {
    currentRating: number | null
    onRate?: (rating: number) => void
    readonly?: boolean
}

export function StarRating({ currentRating, onRate, readonly = false }: StarRatingProps) {
    const [hovered, setHovered] = useState(0)
    const displayRating = hovered || currentRating || 0

    return (
        <div className="flex items-center gap-1" role="group" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    disabled={readonly}
                    onClick={() => onRate?.(star)}
                    onMouseEnter={() => !readonly && setHovered(star)}
                    onMouseLeave={() => setHovered(0)}
                    className={cn(
                        "p-0.5 transition-colors",
                        readonly ? "cursor-default" : "cursor-pointer hover:scale-110",
                    )}
                    aria-label={`Rate ${star} star${star !== 1 ? "s" : ""}`}
                >
                    <Star
                        className={cn(
                            "h-5 w-5",
                            star <= displayRating
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-muted-foreground",
                        )}
                    />
                </button>
            ))}
            {currentRating !== null && (
                <span className="ml-2 text-sm text-muted-foreground">
                    {currentRating.toFixed(1)}
                </span>
            )}
        </div>
    )
}
