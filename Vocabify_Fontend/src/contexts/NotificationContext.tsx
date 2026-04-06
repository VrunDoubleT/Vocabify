import React, {createContext, useContext, useState, useCallback} from 'react'
import type {ReactNode} from 'react'
import {CheckCircle, AlertTriangle, XCircle} from 'lucide-react'
import {AnimatePresence, motion} from 'framer-motion'

type NotificationType = 'success' | 'error' | 'warning'

interface Notification {
    id: string
    type: NotificationType
    message: string
}

interface NotificationContextType {
    showNotification: (type: NotificationType, message: string) => void
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export const useNotification = () => {
    const context = useContext(NotificationContext)
    if (!context) throw new Error('useNotification must be used within NotificationProvider')
    return context
}

export const NotificationProvider = ({children}: {children: ReactNode}) => {
    const [notifications, setNotifications] = useState<Notification[]>([])

    const showNotification = useCallback((type: NotificationType, message: string) => {
        const id = Math.random().toString(36).substring(2)
        setNotifications((prev) => [...prev, {id, type, message}])
    }, [])

    return (
        <NotificationContext.Provider value={{showNotification}}>
            {children}
            {/* Hiển thị stack thông báo ở góc phải */}
            <div className="fixed top-4 right-4 flex flex-col gap-2 z-[9999]">
                <AnimatePresence>
                    {notifications.map((n) => (
                        <Toast
                            key={n.id}
                            notification={n}
                            onClose={(id) =>
                                setNotifications((prev) => prev.filter((x) => x.id !== id))
                            }
                        />
                    ))}
                </AnimatePresence>
            </div>
        </NotificationContext.Provider>
    )
}

interface ToastProps {
    notification: Notification
    onClose: (id: string) => void
}

const Toast = ({notification, onClose}: ToastProps) => {
    const {id, type, message} = notification
    const [progress, setProgress] = useState(100)
    const [paused, setPaused] = useState(false)
    const accumulatedMsRef = React.useRef(0)
    const lastTickRef = React.useRef<number>(Date.now())

    React.useEffect(() => {
        let interval: ReturnType<typeof setInterval>

        const tick = () => {
            if (paused) return
            const now = Date.now()
            const delta = now - lastTickRef.current
            accumulatedMsRef.current += delta
            lastTickRef.current = now

            const remaining = Math.max(5000 - accumulatedMsRef.current, 0)
            const percent = (remaining / 5000) * 100
            setProgress(percent)

            if (accumulatedMsRef.current >= 5000) {
                clearInterval(interval)
                onClose(id)
            }
        }

        // reset last tick when (re)starting
        lastTickRef.current = Date.now()
        interval = setInterval(tick, 50)
        return () => clearInterval(interval)
    }, [paused, id, onClose])

    const getIcon = () => {
        switch (type) {
            case 'success':
                return <CheckCircle className="text-green-300 w-5 h-5" />
            case 'error':
                return <XCircle className="text-red-300 w-5 h-5" />
            case 'warning':
                return <AlertTriangle className="text-yellow-300 w-5 h-5" />
        }
    }

    return (
        <motion.div
            initial={{opacity: 0, x: 50}}
            animate={{opacity: 1, x: 0}}
            exit={{opacity: 0, x: 50}}
            transition={{duration: 0.3}}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => {
                lastTickRef.current = Date.now()
                setPaused(false)
            }}
            className={`relative w-72 p-3 rounded-xl backdrop-blur-xl bg-white/10 border border-white/20 shadow-lg flex items-start gap-3 overflow-hidden text-[rgb(var(--app-fg-rgb))]`}
        >
            <div className="mt-0.5">{getIcon()}</div>
            <p className="text-sm text-[rgba(var(--app-fg-rgb),0.9)]">{message}</p>

            {/* Thanh tiến trình */}
            <div
                className="absolute bottom-0 left-0 h-1 bg-white/30"
                style={{width: `${progress}%`, transition: paused ? 'none' : 'width 0.05s linear'}}
            />
        </motion.div>
    )
}
