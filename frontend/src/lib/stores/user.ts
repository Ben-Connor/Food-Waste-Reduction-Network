import { create } from 'zustand'
import { BackendUser } from '../types'

interface UserState {
    user: BackendUser | null
    setUser: (user: BackendUser | null) => void
    logout: () => void
}

export const useUserStore = create<UserState>()((set) => ({
    user: null,
    setUser: (user) => set({ user }),
    logout: () => set({ user: null }),
}))
