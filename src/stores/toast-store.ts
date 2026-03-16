import { create } from "zustand"

export type ToastType = "success" | "error" | "info"

export interface ToastMessage {
    id: string
    message: string
    type: ToastType
    duration?: number
}

interface ToastStore {
    toasts: ToastMessage[]
    addToast: (message: Omit<ToastMessage, "id">) => void
    removeToast: (id: string) => void
}

export const useToastStore = create<ToastStore>((set) => ({
    toasts: [],
    addToast: (toast) => {
        const id = Math.random().toString(36).substring(2, 9)
        set((state) => ({
            toasts: [...state.toasts, { ...toast, id }],
        }))
    },
    removeToast: (id) =>
        set((state) => ({
            toasts: state.toasts.filter((t) => t.id !== id),
        })),
}))

export const toast = {
    success: (message: string, duration = 3000) => useToastStore.getState().addToast({ message, type: "success", duration }),
    error: (message: string, duration = 4000) => useToastStore.getState().addToast({ message, type: "error", duration }),
    info: (message: string, duration = 3000) => useToastStore.getState().addToast({ message, type: "info", duration }),
}
