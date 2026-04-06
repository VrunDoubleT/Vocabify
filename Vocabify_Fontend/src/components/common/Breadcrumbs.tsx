import {Link, useLocation} from 'react-router-dom'
import {ChevronRight} from 'lucide-react'

const Breadcrumbs = () => {
    const location = useLocation()
    const pathnames = location.pathname.split('/').filter((x) => x)

    const nameMap: Record<string, string> = {
        'topic-manager': 'Topic Manager',
        'listening-manager': 'Listening Manager',
        'listening-creator': 'Listening Creator',
        'listening-practice': 'Listening Practice'
    }

    if (pathnames.length === 0) return null

    return (
        <nav className="flex mt-5 items-center text-sm text-[rgb(var(--app-fg-rgb))] mb-5 w-full max-w-5xl z-50 backdrop-blur-xl bg-white/10 rounded-xl border border-white/20 p-4">
            <Link to="/" className="hover:text-blue-600 font-medium">
                Home
            </Link>

            {pathnames.map((value, index) => {
                const to = '/' + pathnames.slice(0, index + 1).join('/')
                const isLast = index === pathnames.length - 1

                return (
                    <div key={to} className="flex items-center">
                        <ChevronRight size={16} className="mx-2 text-gray-400" />
                        {isLast ? (
                            <span className="font-semibold text-[rgb(var(--app-fg-rgb))]">
                                {nameMap[value] ?? decodeURIComponent(value)}
                            </span>
                        ) : (
                            <Link to={to} className="hover:text-blue-600">
                                {nameMap[value] ?? decodeURIComponent(value)}
                            </Link>
                        )}
                    </div>
                )
            })}
        </nav>
    )
}

export default Breadcrumbs
