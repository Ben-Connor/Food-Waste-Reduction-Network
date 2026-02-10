import { create } from 'zustand'
import { BackendUser } from '../types'

export const useUserStore = create<BackendUser>()((set) => ({
    id: 1,
    username: "Username",
    initials: "U",
    email: "username@example.com",
    createdAt: new Date(),
    updatedAt: new Date(),
    passwordHash: "$password_hash$"
}))
