"use client"

import { useToastStore } from "@/stores/toast-store"
import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle2, XCircle, Info, X } from "lucide-react"
import { useEffect } from "react"
import { cn } from "@/lib/utils"

export function ToastProvider() {
    const { toasts, removeToast } = useToastStore()

    return (
        <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none w-full max-w-sm">
            <AnimatePresence>
                {toasts.map((t) => (
                    <ToastItem key={t.id} toast={t} onRemove={() => removeToast(t.id)} />
                ))}
            </AnimatePresence>
        </div>
    )
}

function ToastItem({
    toast: t,
    onRemove,
}: {
    toast: { id: string; message: string; type: "success" | "error" | "info"; duration?: number }
    onRemove: () => void
}) {
    useEffect(() => {
        if (t.duration !== Infinity) {
            const timer = setTimeout(() => {
                onRemove()
            }, t.duration || 3000)
            return () => clearTimeout(timer)
        }
    }, [t.duration, onRemove])

    const icons = {
        success: <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />,
        error: <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />,
        info: <Info className="h-4 w-4 text-blue-600 dark:text-blue-400" />,
    }

    const bgStyles = {
        success: "bg-green-50 border-green-200 dark:bg-green-950/30 dark:border-green-900/50",
        error: "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-900/50",
        info: "bg-blue-50 border-blue-200 dark:bg-blue-950/30 dark:border-blue-900/50",
    }

    const progressStyles = {
        success: "bg-green-500",
        error: "bg-red-500",
        info: "bg-blue-500",
    }

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={cn(
                "pointer-events-auto relative overflow-hidden rounded-xl border p-3 shadow-lg backdrop-blur-md",
                bgStyles[t.type]
            )}
        >
            <div className="flex items-start gap-3">
                <div className="mt-0.5 shrink-0">{icons[t.type]}</div>
                <div className="flex-1">
                    <p className="text-[13px] font-medium text-foreground leading-relaxed">
                        {t.message}
                    </p>
                </div>
                <button
                    onClick={onRemove}
                    className="shrink-0 p-1 rounded-md opacity-50 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
                >
                    <X className="h-3.5 w-3.5" />
                </button>
            </div>

            {t.duration && t.duration !== Infinity && (
                <motion.div
                    initial={{ width: "100%" }}
                    animate={{ width: 0 }}
                    transition={{ duration: t.duration / 1000, ease: "linear" }}
                    className={cn("absolute bottom-0 left-0 h-0.5", progressStyles[t.type])}
                />
            )}
        </motion.div>
    )
}
