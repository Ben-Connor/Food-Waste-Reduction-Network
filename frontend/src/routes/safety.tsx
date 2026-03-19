import { createFileRoute } from "@tanstack/react-router"
import { RouteUrl } from "@/lib/consts"

export const Route = createFileRoute(RouteUrl.SAFETY)({
    component: SafetyPage,
})

function SafetyPage() {
    return (
        <div className="w-full flex flex-col items-center px-4 py-12">
            <div className="w-full max-w-2xl flex flex-col gap-8">
                <div className="flex flex-col gap-2">
                    <h1 className="text-3xl font-bold tracking-tight">Safety Guidelines</h1>
                    <p className="text-sm text-muted-foreground">
                        Follow these guidelines to ensure every food exchange is safe and positive.
                    </p>
                </div>

                <div className="flex flex-col gap-6 text-sm text-foreground">
                    <section className="flex flex-col gap-2">
                        <h2 className="text-base font-semibold">1. Food Storage</h2>
                        <p className="text-muted-foreground">
                            Keep perishable items refrigerated at or below 5°C until collection.
                            Check that hot foods are kept above 63°C if being held warm. Never
                            leave perishables at room temperature for more than two hours.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2">
                        <h2 className="text-base font-semibold">2. Hygiene</h2>
                        <p className="text-muted-foreground">
                            Wash hands thoroughly before handling or packaging food. Use clean,
                            food-safe containers and ensure lids are properly sealed. Do not list
                            food that has been stored in unhygienic conditions.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2">
                        <h2 className="text-base font-semibold">3. Allergen Awareness</h2>
                        <p className="text-muted-foreground">
                            Always check allergen declarations on every listing before collecting
                            food. If you are unsure whether an item contains a specific allergen,
                            contact the seller directly before reserving. Sellers are legally
                            required to declare all 14 major allergens under Natasha's Law.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2">
                        <h2 className="text-base font-semibold">4. Expiry Dates</h2>
                        <p className="text-muted-foreground">
                            Never consume food past its use-by date — this is a legal food safety
                            boundary. Best-before dates are quality guidelines only; food may
                            still be safe after this date if stored correctly. When in doubt,
                            discard the item.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2">
                        <h2 className="text-base font-semibold">5. Safe Collection</h2>
                        <p className="text-muted-foreground">
                            Arrange collection in a public, well-lit location. Bring a friend if
                            you feel uncomfortable meeting alone. Let someone you trust know where
                            you are going and when you expect to return. Trust your instincts — if
                            something feels wrong, cancel the collection.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2">
                        <h2 className="text-base font-semibold">6. Reporting</h2>
                        <p className="text-muted-foreground">
                            Report any suspicious or unsafe listings immediately using the Report
                            button on the listing page. Our moderation team reviews all reports
                            promptly. Do not collect food from a listing you believe to be unsafe
                            or misleading.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}
