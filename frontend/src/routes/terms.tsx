import { createFileRoute } from "@tanstack/react-router"
import { RouteUrl } from "@/lib/consts"

export const Route = createFileRoute(RouteUrl.TERMS)({
    component: TermsPage,
})

function TermsPage() {
    return (
        <div className="w-full flex flex-col items-center px-4 py-12">
            <div className="w-full max-w-2xl flex flex-col gap-8">
                <div className="flex flex-col gap-2">
                    <h1 className="text-3xl font-bold tracking-tight">Terms of Use</h1>
                    <p className="text-sm text-muted-foreground">
                        Last updated: March 2026
                    </p>
                </div>

                <div className="flex flex-col gap-6 text-sm text-foreground">
                    <section className="flex flex-col gap-2">
                        <h2 className="text-base font-semibold">1. Platform Disclaimer</h2>
                        <p className="text-muted-foreground">
                            FWRN operates solely as a neutral hosting platform that facilitates
                            connections between users. FWRN is not a party to any transaction
                            between users and does not sell, supply, or distribute food in any
                            capacity.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2">
                        <h2 className="text-base font-semibold">2. Food Business Operator Status</h2>
                        <p className="text-muted-foreground">
                            FWRN is not a Food Business Operator (FBO) as defined under UK food
                            safety legislation. All food is listed and exchanged solely between
                            individual users at their own discretion. Users who list food items
                            bear full responsibility for compliance with applicable food safety
                            law.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2">
                        <h2 className="text-base font-semibold">3. User Responsibility</h2>
                        <p className="text-muted-foreground">
                            Users are solely responsible for the safety, quality, and accuracy of
                            any food they list on the platform. Sellers must declare all allergens
                            as required by Natasha's Law (UK Food Information Amendment 2021).
                            FWRN accepts no responsibility for inaccurate, incomplete, or
                            misleading listings.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2">
                        <h2 className="text-base font-semibold">4. Allergen Disclosure</h2>
                        <p className="text-muted-foreground">
                            All food listings must include complete and accurate allergen
                            information prior to publication. Failure to declare allergens
                            accurately, or any attempt to obscure or omit allergen information,
                            may result in immediate account suspension and referral to the
                            relevant authorities.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2">
                        <h2 className="text-base font-semibold">5. No Warranty</h2>
                        <p className="text-muted-foreground">
                            Food items listed on FWRN are provided "as is". FWRN makes no
                            warranties, express or implied, regarding the safety, quality,
                            fitness for purpose, or edibility of any item listed by users on the
                            platform.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2">
                        <h2 className="text-base font-semibold">6. Limitation of Liability</h2>
                        <p className="text-muted-foreground">
                            To the fullest extent permitted by law, FWRN shall not be liable for
                            any illness, injury, allergic reaction, loss, or damage of any kind
                            arising from the consumption of, or exposure to, food obtained
                            through the platform.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2">
                        <h2 className="text-base font-semibold">7. Data Protection</h2>
                        <p className="text-muted-foreground">
                            User data is processed in accordance with the UK General Data
                            Protection Regulation (UK GDPR). Personal information is only shared
                            between transaction parties to the extent strictly necessary to
                            facilitate collection of a listed item.
                        </p>
                    </section>

                    <section className="flex flex-col gap-2">
                        <h2 className="text-base font-semibold">8. Reporting</h2>
                        <p className="text-muted-foreground">
                            Users are required to report any content that is unsafe, misleading,
                            or potentially illegal immediately. FWRN reserves the right to remove
                            any listing and suspend any account that is found to be in breach of
                            these terms.
                        </p>
                    </section>
                </div>

                <a
                    href={RouteUrl.LOGIN}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                    ← Back to Login
                </a>
            </div>
        </div>
    )
}
