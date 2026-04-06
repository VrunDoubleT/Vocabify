import {BookOpen, User} from 'lucide-react'

export default function NavigationHeader() {
    return (
        <div className="w-full mt-4 max-w-5xl z-50 backdrop-blur-xl bg-white/10 rounded-xl border border-white/20 p-4">
            <div className="flex items-center justify-between">
                {/* Logo/Brand */}
                <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl backdrop-blur-lg bg-gradient-to-br from-blue-500/30 to-purple-500/30 border border-white/30 flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-[rgb(var(--app-fg-rgb))]" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-[rgb(var(--app-fg-rgb))] drop-shadow-lg">
                            ListenUp
                        </h1>
                        <p className="text-[rgba(var(--app-fg-rgb),0.7)] text-sm drop-shadow">
                            Version: 1.1.1
                        </p>
                    </div>
                </div>

                {/* Navigation */}
                {/* <nav className="flex items-center gap-3">
                    {navigationItems.map((item) => {
                        const isActive = currentPath === item.path

                        return (
                            <button
                                key={item.id}
                                onClick={() => handleNavigation(item.path)}
                                className={`group flex items-center gap-2 px-5 py-3 rounded-xl backdrop-blur-lg border transition-all duration-300 hover:scale-105 ${
                                    isActive
                                        ? 'bg-white/20 border-white/40 text-white shadow-lg'
                                        : 'bg-white/5 border-white/20 text-white/70 hover:bg-white/10 hover:text-white hover:border-white/30'
                                }`}
                                style={
                                    isActive
                                        ? {
                                              boxShadow: `0 0 20px ${item.color}40`,
                                              borderColor: `${item.color}60`
                                          }
                                        : {}
                                }
                            >
                                <div
                                    className="transition-colors duration-300"
                                    style={{color: isActive ? item.color : undefined}}
                                >
                                    {item.icon}
                                </div>
                                <span className="font-semibold">{item.label}</span>
                            </button>
                        )
                    })}
                </nav> */}

                {/* User Profile */}
                <div className="relative">
                    <button className="flex items-center gap-3 p-2 rounded-xl backdrop-blur-lg bg-white/5 border border-white/20 hover:bg-white/10 transition-all duration-300">
                        <div className="text-right">
                            <p className="text-[rgb(var(--app-fg-rgb))] font-medium text-sm">
                                Welcome back!
                            </p>
                            <p className="text-[rgba(var(--app-fg-rgb),0.7)] text-xs">
                                Ready to learn?
                            </p>
                        </div>
                        <div className="w-10 h-10 rounded-full backdrop-blur-lg bg-gradient-to-br from-blue-500/30 to-purple-500/30 border border-white/30 flex items-center justify-center">
                            <User className="w-5 h-5 text-[rgb(var(--app-fg-rgb))]" />
                        </div>
                    </button>
                </div>
            </div>
        </div>
    )
}
