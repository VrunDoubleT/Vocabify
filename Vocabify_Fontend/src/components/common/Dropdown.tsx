import {Check} from 'lucide-react'
import {useEffect, useRef, useState, type MouseEvent, type ReactNode} from 'react'
import {twMerge} from 'tailwind-merge'
import ReactDOM from 'react-dom'

type AlignType = 'left' | 'right' | 'center'

interface DropdownProps {
    trigger: ReactNode
    children: ReactNode
    align?: AlignType
    className?: string
    closeOnClick?: boolean
    onOpenChange?: (isOpen: boolean) => void
    width?: string | number
    minWidth?: string | number
}

interface DropdownMenuProps {
    children: ReactNode
    className?: string
}

interface DropdownItemProps {
    children: ReactNode
    onClick?: (e: MouseEvent<HTMLButtonElement>) => void
    icon?: ReactNode
    disabled?: boolean
    selected?: boolean
    className?: string
    danger?: boolean
}

interface DropdownLabelProps {
    children: ReactNode
    className?: string
}

const Dropdown: React.FC<DropdownProps> = ({
    trigger,
    children,
    align = 'left',
    className = '',
    closeOnClick = true,
    onOpenChange,
    width,
    minWidth
}) => {
    const [isOpen, setIsOpen] = useState<boolean>(false)
    const dropdownRef = useRef<HTMLDivElement>(null)
    const parentRef = useRef<HTMLDivElement | null>(null)
    const [coords, setCoords] = useState({top: 0, left: 0, width: 0})

    useEffect(() => {
        const handleClickOutside = (event: Event) => {
            const target = event.target as Node
            if (dropdownRef.current && !dropdownRef.current.contains(target)) {
                const dropdownPortal = document.querySelector('[data-dropdown-portal]')
                if (!dropdownPortal?.contains(target)) {
                    setIsOpen(false)
                    onOpenChange?.(false)
                }
            }
        }

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside)
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [isOpen, onOpenChange])

    useEffect(() => {
        if (!isOpen || !parentRef.current) return

        const updateCoords = () => {
            const rect = parentRef.current!.getBoundingClientRect()
            let left = rect.left
            if (align === 'right') left = rect.right
            else if (align === 'center') left = rect.left + rect.width / 2

            setCoords({
                top: rect.bottom + window.scrollY,
                left: left + window.scrollX,
                width: rect.width
            })
        }

        updateCoords()
        document.addEventListener('scroll', updateCoords, {passive: true, capture: true})
        window.addEventListener('resize', updateCoords)

        return () => {
            document.removeEventListener('scroll', updateCoords, true)
            window.removeEventListener('resize', updateCoords)
        }
    }, [isOpen, align])

    const handleToggle = () => {
        const newState = !isOpen
        setIsOpen(newState)
        onOpenChange?.(newState)
    }

    const handleItemClick = () => {
        if (closeOnClick) {
            setIsOpen(false)
            onOpenChange?.(false)
        }
    }

    return (
        <div ref={dropdownRef} className={twMerge('relative inline-block', className)}>
            <div ref={parentRef} onClick={handleToggle}>
                {trigger}
            </div>

            {isOpen &&
                ReactDOM.createPortal(
                    <div
                        data-dropdown-portal
                        style={{
                            position: 'absolute',
                            top: coords.top,
                            left: coords.left,
                            width: width || coords.width,
                            minWidth: minWidth || 'auto',
                            zIndex: 9999,
                            transform:
                                align === 'right'
                                    ? 'translateX(-100%)'
                                    : align === 'center'
                                    ? 'translateX(-50%)'
                                    : undefined
                        }}
                        onClick={handleItemClick}
                    >
                        {children}
                    </div>,
                    document.body
                )}
        </div>
    )
}

const DropdownDivider: React.FC = () => {
    return <div className="border-t border-white/10 my-1" />
}

const DropdownItem: React.FC<DropdownItemProps> = ({
    children,
    onClick,
    icon,
    disabled = false,
    selected = false,
    className = '',
    danger = false
}) => {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`w-full flex items-center cursor-pointer gap-3 px-4 py-2.5 text-left transition-all ${
                disabled
                    ? 'opacity-50 cursor-not-allowed'
                    : danger
                    ? 'hover:bg-red-500/20 text-red-400'
                    : 'hover:bg-white/10 text-[rgb(var(--app-fg-rgb))]'
            } ${selected ? 'bg-white/10' : ''} ${className}`}
        >
            {icon && <span className="flex-shrink-0">{icon}</span>}
            <span className="flex-1">{children}</span>
            {selected && <Check className="w-4 h-4 flex-shrink-0" />}
        </button>
    )
}

const DropdownLabel: React.FC<DropdownLabelProps> = ({children, className = ''}) => {
    return (
        <div
            className={`px-4 py-2 text-xs text-[rgba(var(--app-fg-rgb),0.6)] font-semibold uppercase tracking-wider ${className}`}
        >
            {children}
        </div>
    )
}

const DropdownMenu: React.FC<DropdownMenuProps> = ({children, className = ''}) => {
    return (
        <div
            className={twMerge(
                `backdrop-blur-lg bg-white/10 z-40 border border-white/20 rounded-lg shadow-xl overflow-hidden ${className}`
            )}
        >
            {children}
        </div>
    )
}

export {Dropdown, DropdownMenu, DropdownItem, DropdownDivider, DropdownLabel}
export type {DropdownProps, DropdownMenuProps, DropdownItemProps, DropdownLabelProps, AlignType}
