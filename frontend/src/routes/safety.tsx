import { createFileRoute } from "@tanstack/react-router"
import { RouteUrl } from "@/lib/consts"

export const Route = createFileRoute(RouteUrl.SAFETY)({
    component: SafetyPage,
})

function SafetyPage() {
    return (
        <div className="w-full flex flex-col items-center px-4 py-12">
            <div className="w-full max-w-2xl flex flex-col gap-10">
                <div className="flex flex-col gap-2">
                    <h1 className="text-3xl font-bold tracking-tight">Safety Guidelines</h1>
                    <p className="text-sm text-muted-foreground">
                        Follow these guidelines to ensure every food exchange is safe and positive :).
                    </p>
                </div>

                {/* SELLERS */}
                <div className="flex flex-col gap-6">
                    <h2 className="text-xl font-semibold">For Sellers:</h2>

                    <section className="flex flex-col gap-2 text-sm">
                        <h3 className="font-medium">Food Storage</h3>
                        <p className="text-muted-foreground">
                            Keep perishable items refrigerated at or below 5°C until collection.
                            Hot foods should be kept above 63°C if being held warm. Never leave
                            perishables at room temperature for more than two hours.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2 text-sm">
                        <h3 className="font-medium">Hygiene</h3>
                        <p className="text-muted-foreground">
                            Always wash hands thoroughly before handling or packaging food. Use clean,
                            food-safe containers and ensure lids are properly sealed. Never list
                            food that has been stored or cooked in unhygienic conditions.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2 text-sm">
                        <h3 className="font-medium">Allergen Declarations</h3>
                        <p className="text-muted-foreground">
                            Clearly declare all allergens in your listings. You are legally required
                            to declare all 14 major allergens under Natasha's Law.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2 text-sm">
                        <h3 className="font-medium">Expiry Dates</h3>
                        <p className="text-muted-foreground">
                            Never list food past its use-by date, and ensure the entered use-by date is accurate.
                            Ensure all items are safe for consumption at the point of collection. If you are unsure, do not list
                            it.
                        </p>
                    </section>
                </div>

                {/* BUYERS */}
                <div className="flex flex-col gap-6">
                    <h2 className="text-xl font-semibold">For Buyers:</h2>

                    <section className="flex flex-col gap-2 text-sm">
                        <h3 className="font-medium">Allergen Awareness</h3>
                        <p className="text-muted-foreground">
                            Always check allergen information before collecting food. If unsure,
                            contact the seller before reserving.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2 text-sm">
                        <h3 className="font-medium">Expiry Dates</h3>
                        <p className="text-muted-foreground">
                            Never consume food past its use-by date. Best-before dates relate to
                            quality, not safety. When in doubt, discard the item. Food should not be listed past
                            its use-by date, but always double check.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2 text-sm">
                        <h3 className="font-medium">Safe Collection</h3>
                        <p className="text-muted-foreground">
                            Arrange collection in a public, well-lit location. Bring a friend if
                            needed and let someone know your plans. Trust your instincts and cancel
                            if something feels unsafe.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2 text-sm">
                        <h3 className="font-medium">Reporting</h3>
                        <p className="text-muted-foreground">
                            Please report any suspicious or unsafe listings, our admin team will handle it.
                            Never collect food from listings that appear misleading or unsafe.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    )
}