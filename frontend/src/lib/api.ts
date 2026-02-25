import ky from "ky"
import { toast } from "sonner"

const api = ky.create({
    prefixUrl: import.meta.env.VITE_API_URL,
    credentials: "include",
    hooks: {
        afterResponse: [
            async (request, options, response) => {
                if (!response.ok) {
                    if (response.status === 401) {
                        if (!request.url.endsWith("/users/")) {
                            toast.error("You must be logged in.", { icon: "🔒" })
                        }
                    } else if (response.status === 403) {
                        toast.error("You don't have sufficient permissions.", { icon: "🚫" })
                    } else if (response.status >= 500) {
                        toast.error("A server error occurred. Please try again later.")
                    } else if (request.method !== "GET" && response.status >= 400) {
                        const body = await response.clone().json().catch(() => null)
                        toast.error(body?.detail || "An error occurred.")
                    }
                } else if (request.method !== "GET") {
                    if (request.method === "POST") {
                        toast.success("Created successfully.")
                    } else if (request.method === "PATCH") {
                        toast.success("Updated successfully.")
                    } else if (request.method === "DELETE") {
                        toast.success("Deleted successfully.")
                    }
                }
            }
        ]
    }
})

export default api
