import { useState } from "react"
import { createFileRoute, Link } from "@tanstack/react-router"
import { AuthProvider, RouteUrl } from "@/lib/consts"
import { IconBrandGithub, IconBrandDiscord } from "@tabler/icons-react"
import { WorkerButton } from "@/components/custom-ui/worker-button"

export const Route = createFileRoute(RouteUrl.LOGIN)({
    component: LoginPage,
})

function LoginPage() {
    const [loadingState, setLoadingProvider] = useState<AuthProvider | null>(null)

    function redirectToProvider(provider: AuthProvider) {
        setLoadingProvider(provider)
        const api = import.meta.env.VITE_API_URL
        window.location.href = `${api}/auth/${provider.toString()}`
    }

    return (
		<div className="w-full flex flex-col items-center justify-center px-4 py-12 gap-8">
			<div className="flex flex-col gap-2 text-center">
				<h1 className="text-3xl font-bold tracking-tight">Welcome Back</h1>
				<p className="text-sm text-muted-foreground">
					Select a provider to log in to your account
				</p>
			</div>
			<div className="w-full flex flex-col gap-4 items-center">
				<WorkerButton
					onClick={() => redirectToProvider(AuthProvider.GITHUB)}
					isLoading={loadingState === AuthProvider.GITHUB}
					icon={IconBrandGithub}
					variant="outline"
					className="w-sm h-11"
				>
					Sign in with GitHub
				</WorkerButton>
				<WorkerButton
					onClick={() => redirectToProvider(AuthProvider.DISCORD)}
					isLoading={loadingState === AuthProvider.DISCORD}
					icon={IconBrandDiscord}
					className="w-sm h-11 bg-[#5865F2] text-white hover:bg-[#4752C4]"
				>
					Sign in with Discord
				</WorkerButton>
			</div>
			<p className="px-8 text-center text-sm text-muted-foreground">
				By clicking continue, you agree to our <Link to={RouteUrl.DASHBOARD.toString()}>Terms of Service</Link>.
			</p>
		</div>
    )
}
