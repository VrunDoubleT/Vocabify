import {createContext, useContext, useState, useCallback} from 'react'
import type {ReactNode} from 'react'
import {motion, AnimatePresence} from 'framer-motion'
import {AlertTriangle} from 'lucide-react'

interface ConfirmContextType {
    confirm: (message: string, onConfirm: () => void) => void
}

const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined)

export const useConfirm = () => {
    const ctx = useContext(ConfirmContext)
    if (!ctx) throw new Error('useConfirm must be used within ConfirmProvider')
    return ctx
}

interface ConfirmData {
    message: string
    onConfirm: () => void
}

export const ConfirmProvider = ({children}: {children: ReactNode}) => {
    const [confirmData, setConfirmData] = useState<ConfirmData | null>(null)

    const confirm = useCallback((message: string, onConfirm: () => void) => {
        setConfirmData({message, onConfirm})
    }, [])

    const handleConfirm = () => {
        if (confirmData) {
            confirmData.onConfirm()
            setConfirmData(null)
        }
    }

    const handleCancel = () => {
        setConfirmData(null)
    }

    return (
        <ConfirmContext.Provider value={{confirm}}>
            {children}

            <AnimatePresence>
                {confirmData && (
                    <motion.div
                        className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/40 backdrop-blur-lg"
                        onClick={handleCancel}
                        initial={{opacity: 0}}
                        animate={{opacity: 1}}
                        exit={{opacity: 0}}
                    >
                        <motion.div
                            onClick={(e) => e.stopPropagation()}
                            initial={{scale: 0.8, opacity: 0}}
                            animate={{scale: 1, opacity: 1}}
                            exit={{scale: 0.8, opacity: 0}}
                            transition={{duration: 0.2}}
                            className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl shadow-2xl p-6 w-[480px] text-center relative text-[rgb(var(--app-fg-rgb))]"
                        >
                            <div className="flex flex-col items-center gap-3">
                                <AlertTriangle className="text-yellow-300 w-16 h-16" />
                                <h2 className="text-lg font-semibold text-[rgb(var(--app-fg-rgb))]">
                                    {confirmData.message}
                                </h2>
                            </div>

                            <div className="mt-6 flex justify-center gap-3">
                                <button
                                    onClick={handleCancel}
                                    className="px-6 py-3 cursor-pointer rounded-lg bg-white/5 hover:bg-white/10 border border-white/20 text-white transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleConfirm}
                                    className="px-6 py-3 cursor-pointer rounded-lg bg-red-500/80 hover:bg-red-500 text-white border border-red-400/40 transition-colors"
                                >
                                    Delete
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </ConfirmContext.Provider>
    )
}
