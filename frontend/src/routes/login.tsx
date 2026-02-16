import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { RouteUrl } from "@/lib/consts"
import { Button } from "@/components/ui/button"
import { useUserStore } from "@/lib/stores/user"
import { getUser } from "@/lib/queries/user"

export const Route = createFileRoute(RouteUrl.LOGIN)({
	component: LoginPage,
})

function LoginPage() {
	const [status, setStatus] = useState<string | null>(null)
	const user = useUserStore((state) => state.user)
	const setUser = useUserStore((state) => state.setUser)

	function redirectToProvider(provider: string) {
		const api = import.meta.env.VITE_API_URL
		// Full browser redirect to backend auth endpoint (HttpOnly cookie flow)
		window.location.href = `${api}/auth/${provider}`
	}

	async function checkSession() {
		try {
			setStatus("Checking...")
			const userData = await getUser()
			setUser(userData)
			setStatus("Logged in")
		} catch (err: any) {
			setUser(null)
			setStatus("Logged out")
		}
	}

	return (
		<div className="mx-auto max-w-md px-4 py-12">
			<h1 className="mb-6 text-2xl font-semibold">Sign in</h1>

			<div className="space-y-3">
				<Button onClick={() => redirectToProvider("github")}>Sign in with GitHub</Button>
				<Button onClick={() => redirectToProvider("discord")} variant="secondary">Sign in with Discord</Button>
			</div>

			<div className="mt-6">
				<div className="mb-2 text-sm text-muted-foreground">Session</div>
				<div className="flex gap-2">
					<Button onClick={checkSession} size="sm">Check session</Button>
					<div className="flex-1 self-center text-sm">{status ?? "Unknown"}</div>
				</div>
			</div>
		</div>
	)
}
