import { useEffect, useMemo, useState } from "react"
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet"
import L, { type LatLngTuple } from "leaflet"
import { Link } from "@tanstack/react-router"
import { formatDistanceToNow } from "date-fns"
import { ImageOff } from "lucide-react"

import { BackendListing } from "@/lib/types"
import { LocationFilter } from "@/lib/queries/listing"
import { ALLERGEN_LABELS, CATEGORY_LABELS, DIETARY_CATEGORY_LABELS } from "@/lib/tables/listings"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

// react-leaflet + OpenStreetMap: zero API key, React 19-compatible, and tile
// traffic goes only to tile.openstreetmap.org — keeps the D3 ethics checklist
// "NO" on third-party data collection.

interface ListingsMapProps {
    listings: BackendListing[]
    filterNodes: React.ReactNode
    locationFilter: LocationFilter | undefined
}

// Fixed initial viewport: every participant must see exactly the same map at
// load regardless of device or browser. Study-determinism invariant — the
// presentation-format IV is the only thing allowed to differ across conditions.
const BATH_CAMPUS: LatLngTuple = [51.3782, -2.3264]
const INITIAL_ZOOM = 15
const MILES_TO_METERS = 1609.344

// CSS-only divIcon sidesteps Leaflet's raster-asset path breakage under Vite
// entirely, and lets us swap colour for selection state without loading a
// second image.
const pinHtml = (fill: string, outline: string | null): string =>
    `<div style="width:24px;height:34px;">`
    + `<div style="width:22px;height:22px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);margin-left:1px;background:${fill};border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,0.35);${outline ? `outline:3px solid ${outline};outline-offset:1px;` : ""}"></div>`
    + `</div>`

const BASE_ICON = L.divIcon({
    html: pinHtml("#2563eb", null),
    className: "fwrn-map-pin",
    iconSize: [24, 34],
    iconAnchor: [12, 30],
    popupAnchor: [0, -28],
})

const SELECTED_ICON = L.divIcon({
    html: pinHtml("#16a34a", "#bbf7d0"),
    className: "fwrn-map-pin fwrn-map-pin--selected",
    iconSize: [28, 38],
    iconAnchor: [14, 34],
    popupAnchor: [0, -32],
})

// Deterministic per-listing offset (~±6m) for co-located markers, derived
// purely from the listing id so any two participants see identical positions.
const deterministicOffset = (id: number): readonly [number, number] => {
    const hash = Math.imul(id | 0, 2654435761) >>> 0
    const dx = ((hash & 0xffff) / 0xffff - 0.5) * 0.00012
    const dy = (((hash >>> 16) & 0xffff) / 0xffff - 0.5) * 0.00012
    return [dx, dy]
}

interface PlacedListing {
    listing: BackendListing
    position: LatLngTuple
}

interface PlacementResult {
    placed: PlacedListing[]
    omittedCount: number
}

// Wheel zoom is only live while the cursor is over the map — prevents the map
// from hijacking page scroll without forcing a click-to-activate affordance.
const HoverScrollZoom = (): null => {
    const map = useMap()
    useEffect(() => {
        const container = map.getContainer()
        const enable = (): void => { map.scrollWheelZoom.enable() }
        const disable = (): void => { map.scrollWheelZoom.disable() }
        container.addEventListener("mouseenter", enable)
        container.addEventListener("mouseleave", disable)
        return () => {
            container.removeEventListener("mouseenter", enable)
            container.removeEventListener("mouseleave", disable)
        }
    }, [map])
    return null
}

export const ListingsMap = ({ listings, filterNodes, locationFilter }: ListingsMapProps) => {
    const [selectedId, setSelectedId] = useState<number | null>(null)

    const { placed, omittedCount }: PlacementResult = useMemo(() => {
        const withCoords = listings.filter(
            (l): l is BackendListing & { latitude: number; longitude: number } =>
                l.latitude !== null && l.longitude !== null,
        )
        const bucketCounts = new Map<string, number>()
        for (const l of withCoords) {
            const key = `${l.latitude},${l.longitude}`
            bucketCounts.set(key, (bucketCounts.get(key) ?? 0) + 1)
        }
        const placed: PlacedListing[] = withCoords.map((l): PlacedListing => {
            const key = `${l.latitude},${l.longitude}`
            const collides = (bucketCounts.get(key) ?? 0) > 1
            if (!collides) return { listing: l, position: [l.latitude, l.longitude] }
            const [dx, dy] = deterministicOffset(l.id)
            return { listing: l, position: [l.latitude + dy, l.longitude + dx] }
        })
        return { placed, omittedCount: listings.length - withCoords.length }
    }, [listings])

    return (
        <div className="w-full">
            <div className="flex items-center py-4 justify-end gap-2">
                {filterNodes}
            </div>
            {/* isolate: trap Leaflet's internal pane z-indices (up to 700) in
                their own stacking context so shadcn dropdown portals at z-50
                remain clickable/visible above the map. */}
            <div className="overflow-hidden rounded-md border bg-card isolate">
                <MapContainer
                    center={BATH_CAMPUS}
                    zoom={INITIAL_ZOOM}
                    scrollWheelZoom={false}
                    keyboard
                    style={{ height: 600, width: "100%" }}
                >
                    <HoverScrollZoom />
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {locationFilter && (
                        <Circle
                            center={[locationFilter.latitude, locationFilter.longitude]}
                            radius={locationFilter.radiusMiles * MILES_TO_METERS}
                            pathOptions={{ fillOpacity: 0.08, weight: 1, color: "#2563eb" }}
                        />
                    )}
                    {placed.map(({ listing, position }) => (
                        <Marker
                            key={listing.id}
                            position={position}
                            icon={selectedId === listing.id ? SELECTED_ICON : BASE_ICON}
                            eventHandlers={{
                                click: () => setSelectedId(listing.id),
                                keypress: () => setSelectedId(listing.id),
                                popupclose: () => setSelectedId(prev => prev === listing.id ? null : prev),
                            }}
                        >
                            <Popup>
                                <div className="flex flex-col gap-2 min-w-[220px]">
                                    <div className="h-28 w-full overflow-hidden rounded-md bg-muted flex items-center justify-center">
                                        {listing.imageUrl ? (
                                            <img src={listing.imageUrl} alt={listing.title} className="h-full w-full object-cover" />
                                        ) : (
                                            <ImageOff className="h-8 w-8 text-muted-foreground" />
                                        )}
                                    </div>
                                    <h3 className="text-sm font-semibold leading-tight">{listing.title}</h3>
                                    <div className="flex flex-wrap gap-1">
                                        <Badge variant="outline">{CATEGORY_LABELS[listing.category]}</Badge>
                                        {listing.dietaryCategories.map(d => (
                                            <Badge key={d} variant="outline">{DIETARY_CATEGORY_LABELS[d]}</Badge>
                                        ))}
                                        {listing.allergens.map(a => (
                                            <Badge key={a} variant="outline">{ALLERGEN_LABELS[a]}</Badge>
                                        ))}
                                    </div>
                                    <div className="flex flex-col gap-0.5 text-xs text-muted-foreground">
                                        <span>Expires {formatDistanceToNow(new Date(listing.expiryDate), { addSuffix: true })}</span>
                                        <span>{listing.postcode}</span>
                                    </div>
                                    <Link to="/listings/$listingId" params={{ listingId: listing.id.toString() }} className="block">
                                        <Button size="sm" className="w-full">View Listing</Button>
                                    </Link>
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </div>
            {omittedCount > 0 && (
                <p className="text-xs text-muted-foreground mt-2">
                    {omittedCount === 1
                        ? "1 listing has no location and is not shown on the map."
                        : `${omittedCount} listings have no location and are not shown on the map.`}
                </p>
            )}
        </div>
    )
}
