import React, {createContext, useContext, useState, useEffect, type ReactNode, useRef} from 'react'
import {motion, AnimatePresence} from 'framer-motion'

interface IModalState {
    content: ReactNode | null
    isOpen: boolean
    closeOnOutsideClick?: boolean
}

interface ModalContextType {
    openModal: (component: ReactNode, options?: {closeOnOutsideClick?: boolean}) => void
    closeModal: () => void
}

const ModalContext = createContext<ModalContextType | undefined>(undefined)

export const useModal = () => {
    const context = useContext(ModalContext)
    if (!context) throw new Error('useModal must be used within a ModalProvider')
    return context
}

const ModalProvider: React.FC<{children: ReactNode}> = ({children}) => {
    const [modalState, setModalState] = useState<IModalState>({
        content: null,
        isOpen: false,
        closeOnOutsideClick: true
    })

    const modalRef = useRef<HTMLDivElement>(null)
    const [shake, setShake] = useState(false)

    const openModal = (component: ReactNode, options: {closeOnOutsideClick?: boolean} = {}) => {
        setModalState({
            content: component,
            isOpen: true,
            closeOnOutsideClick: options.closeOnOutsideClick ?? true
        })
    }

    const closeModal = () => {
        setModalState({content: null, isOpen: false})
    }

    // Lock scroll when modal is open (robust: body + html + passive listeners)
    useEffect(() => {
        const htmlEl = document.documentElement
        const bodyEl = document.body
        let scrollY = 0

        const lock = () => {
            // Capture current scroll and fix body to prevent any background scroll
            scrollY = window.scrollY || window.pageYOffset
            bodyEl.style.position = 'fixed'
            bodyEl.style.top = `-${scrollY}px`
            bodyEl.style.left = '0'
            bodyEl.style.right = '0'
            bodyEl.style.width = '100%'
            bodyEl.style.overflow = 'hidden'
            ;(bodyEl.style as any).overscrollBehavior = 'contain'
            htmlEl.style.overflow = 'hidden'
            ;(htmlEl.style as any).overscrollBehavior = 'contain'
        }

        const unlock = () => {
            // Restore body and scroll position
            bodyEl.style.position = ''
            const top = bodyEl.style.top
            bodyEl.style.top = ''
            bodyEl.style.left = ''
            bodyEl.style.right = ''
            bodyEl.style.width = ''
            bodyEl.style.overflow = 'auto'
            ;(bodyEl.style as any).overscrollBehavior = 'auto'
            htmlEl.style.overflow = 'auto'
            ;(htmlEl.style as any).overscrollBehavior = 'auto'
            if (top) {
                const y = -parseInt(top, 10) || 0
                window.scrollTo(0, y)
            }
        }

        if (modalState.isOpen) {
            lock()
        } else {
            unlock()
        }
        return () => {
            unlock()
        }
    }, [modalState.isOpen])

    // Handle click outside
    const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
            if (modalState.closeOnOutsideClick) {
                closeModal()
            } else {
                // Tạo hiệu ứng "co nhẹ" nếu không cho phép đóng
                setShake(true)
                setTimeout(() => setShake(false), 400)
            }
        }
    }

    return (
        <ModalContext.Provider value={{openModal, closeModal}}>
            {children}

            <AnimatePresence>
                {modalState.isOpen && (
                    <motion.div
                        key="overlay"
                        className="fixed inset-0 flex px-8 items-center justify-center z-50 backdrop-blur-lg bg-black/40"
                        onClick={handleOverlayClick}
                        initial={{opacity: 0}}
                        animate={{opacity: 1}}
                        exit={{opacity: 0}}
                        transition={{duration: 0.15, ease: 'easeOut'}}
                    >
                        <motion.div
                            ref={modalRef}
                            className={`shadow-2xl relative ${shake ? 'animate-shake' : ''}`}
                            initial={{scale: 0.95, opacity: 0, y: 10}}
                            animate={{scale: 1, opacity: 1, y: 0}}
                            exit={{scale: 0.95, opacity: 0, y: 10}}
                            transition={{
                                duration: 0.2,
                                ease: [0.16, 1, 0.3, 1]
                            }}
                        >
                            {modalState.content}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </ModalContext.Provider>
    )
}

export default ModalProvider
