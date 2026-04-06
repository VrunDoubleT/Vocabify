import {BookOpen, Headphones} from 'lucide-react'
import {Link} from 'react-router-dom'

export default function EnglishListeningApp() {
    return (
        <div className="w-full flex items-center justify-center mt-6">
            <div className="w-full max-w-6xl">
                <div className="bg-white/10 py-8 px-3 rounded-xl border border-white/20">
                    <h1
                        className="text-3xl font-bold text-[rgb(var(--app-fg-rgb))] text-center mb-2"
                    >
                        Listening Practice System
                    </h1>
                    <p className="text-[rgba(var(--app-fg-rgb),0.8)] text-center text-md">
                        Select the feature you want to use
                    </p>
                </div>

                <div className="grid grid-cols-1 mt-6 md:grid-cols-2 gap-6">
                    {/* Topic Management */}
                    <Link
                        to={`/topic-manager`}
                        className="backdrop-blur-xl flex flex-col gap-2 bg-white/10 rounded-xl border border-white/20 p-8 hover:bg-white/20 transition-all duration-300 cursor-pointer group"
                    >
                        <div className="flex items-center justify-center w-16 h-16 rounded-full bg-white/20 mb-4 group-hover:scale-110 transition-transform duration-300">
                            <BookOpen className="w-8 h-8 text-[rgb(var(--app-fg-rgb))]" />
                        </div>
                        <h2 className="text-2xl font-bold text-[rgb(var(--app-fg-rgb))] mb-2">
                            Topic Management
                        </h2>
                        <p className="text-[rgba(var(--app-fg-rgb),0.7)] text-sm leading-relaxed">
                            Create, edit, and manage study topics. Organize content by category to
                            easily track your learning progress.
                        </p>
                        <div className="mt-4 flex items-center text-[rgba(var(--app-fg-rgb),0.6)] text-sm">
                            <span>Click to access →</span>
                        </div>
                    </Link>

                    {/* Listening Practice Management */}
                    <Link
                        to={`/listening-manager`}
                        className="backdrop-blur-xl flex flex-col gap-2 bg-white/10 rounded-xl border border-white/20 p-8 hover:bg-white/20 transition-all duration-300 cursor-pointer group"
                    >
                        <div className="flex items-center justify-center w-16 h-16 rounded-full bg-white/20 mb-4 group-hover:scale-110 transition-transform duration-300">
                            <Headphones className="w-8 h-8 text-[rgb(var(--app-fg-rgb))]" />
                        </div>
                        <h2 className="text-2xl font-bold text-[rgb(var(--app-fg-rgb))] mb-2">
                            Listening Exercise Management
                        </h2>
                        <p className="text-[rgba(var(--app-fg-rgb),0.7)] text-sm leading-relaxed">
                            Add, update, and manage listening exercises. Upload audio files, provide
                            transcripts, and include comprehension questions for each lesson.
                        </p>
                        <div className="mt-4 flex items-center text-[rgba(var(--app-fg-rgb),0.6)] text-sm">
                            <span>Click to access →</span>
                        </div>
                    </Link>
                </div>
            </div>
        </div>
    )
}
