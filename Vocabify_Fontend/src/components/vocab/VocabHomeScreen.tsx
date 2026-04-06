import {useState} from 'react'
import type {Word} from '../../types/vocab.type'

type Mode = 'type' | 'listen' | 'dictation' | 'flash'

interface Props {
    words: Word[]
    fileName: string
    onOpenFile: () => void
    onStartQuiz: (config: {mode: Mode; count: number; shuffle: boolean}) => void
}

const MODES = [
    {key: 'type', label: 'Type', icon: '⌨️', desc: 'See meaning, type the word'},
    {key: 'listen', label: 'Listen', icon: '👂', desc: 'Hear the word, pick the meaning'},
    {key: 'dictation', label: 'Dictation', icon: '🎧', desc: 'Listen and type what you hear'},
    {key: 'flash', label: 'Flashcards', icon: '🃏', desc: 'Review with flashcards'}
]

export const VocabHomeScreen = ({words, fileName, onOpenFile, onStartQuiz}: Props) => {
    const [mode, setMode] = useState<Mode>('type')
    const [count, setCount] = useState<number>(10)
    const [shuffle, setShuffle] = useState<boolean>(true)

    const maxCount = words.length
    const canStart = words.length > 0

    const handleCountChange = (val: number) => {
        const n = Math.min(Math.max(1, val), maxCount)
        setCount(n)
    }

    return (
        <div className="w-full flex items-center justify-center mt-6">
            <div className="w-full max-w-6xl flex flex-col gap-6">
                <div className="bg-white/10 py-8 px-3 rounded-xl border border-white/20">
                    <h1 className="text-3xl font-bold text-[rgb(var(--app-fg-rgb))] text-center mb-2">
                        Vocab Manager
                    </h1>
                    <p className="text-[rgba(var(--app-fg-rgb),0.8)] text-center text-md">
                        Import a word list and start practicing
                    </p>
                </div>

                {/* FILE */}
                <section className="backdrop-blur-xl bg-white/10 rounded-xl border border-white/20 p-6">
                    <p className="text-[rgb(var(--app-fg-rgb))] font-bold">Import your word list</p>
                    <span className="text-xs text-[rgba(var(--app-fg-rgb),0.7)]">
                        Excel or CSV · 2 columns required
                    </span>

                    <button
                        type="button"
                        onClick={onOpenFile}
                        className={`mt-4 w-full text-left rounded-xl border p-6 transition-all duration-300 hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/30 ${
                            canStart ? 'border-emerald-300/40 bg-emerald-400/5' : 'border-white/20'
                        }`}
                    >
                        <div className="flex items-center gap-4">
                            <div
                                className={`w-12 h-12 flex items-center justify-center rounded-xl border ${
                                    canStart
                                        ? 'bg-emerald-400/10 border-emerald-300/40 text-emerald-200'
                                        : 'bg-white/10 border-white/20 text-[rgb(var(--app-fg-rgb))]'
                                }`}
                            >
                                {canStart ? '✓' : '↑'}
                            </div>

                            <div className="flex-1">
                                {canStart ? (
                                    <>
                                        <p className="text-[rgb(var(--app-fg-rgb))] font-bold">{fileName}</p>
                                        <p className="text-xs text-emerald-200/90">
                                            {words.length} words ready
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <p className="text-[rgb(var(--app-fg-rgb))] font-bold">
                                            Click to select Excel file
                                        </p>
                                        <p className="text-xs text-[rgba(var(--app-fg-rgb),0.7)]">
                                            .xlsx · .xls · .csv
                                        </p>
                                    </>
                                )}
                            </div>

                            <span className="hidden sm:inline-flex text-xs text-[rgba(var(--app-fg-rgb),0.7)] border border-white/20 px-3 py-1 rounded-lg">
                                {canStart ? 'Change file' : 'Browse'}
                            </span>
                        </div>
                    </button>
                </section>

                {canStart ? (
                    <>
                        {/* MODE */}
                        <section className="backdrop-blur-xl bg-white/10 rounded-xl border border-white/20 p-6">
                            <p className="text-[rgba(var(--app-fg-rgb),0.7)] text-xs tracking-widest font-bold">
                                PRACTICE MODE
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                                {MODES.map((m) => {
                                    const active = mode === m.key
                                    return (
                                        <button
                                            key={m.key}
                                            type="button"
                                            onClick={() => setMode(m.key as Mode)}
                                            className={`backdrop-blur-xl flex flex-col gap-2 rounded-xl border p-5 text-left transition-all duration-300 hover:bg-white/20 hover:scale-[1.01] ${
                                                active
                                                    ? 'bg-white/15 border-white/40'
                                                    : 'bg-white/5 border-white/20'
                                            }`}
                                        >
                                            <div className="text-xl">{m.icon}</div>
                                            <p className="text-[rgb(var(--app-fg-rgb))] font-bold">{m.label}</p>
                                            <p className="text-[rgba(var(--app-fg-rgb),0.7)] text-sm leading-relaxed">
                                                {m.desc}
                                            </p>
                                        </button>
                                    )
                                })}
                            </div>
                        </section>

                        {/* CONFIG */}
                        <section className="backdrop-blur-xl bg-white/10 rounded-xl border border-white/20 p-6">
                            <p className="text-[rgba(var(--app-fg-rgb),0.7)] text-xs tracking-widest font-bold">
                                SETTINGS
                            </p>

                            <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                                {/* COUNT */}
                                <div>
                                    <p className="text-sm text-[rgba(var(--app-fg-rgb),0.7)] mb-3">
                                        Number of words
                                    </p>

                                    <div className="flex flex-wrap items-center gap-2">
                                        {[-5, -1].map((n) => (
                                            <button
                                                key={n}
                                                type="button"
                                                onClick={() => handleCountChange(count + n)}
                                                className="px-3 py-2 border border-white/20 rounded-lg bg-white/5 hover:bg-white/15 transition-all duration-300"
                                            >
                                                {n}
                                            </button>
                                        ))}

                                        <span className="text-2xl font-bold w-14 text-center text-[rgb(var(--app-fg-rgb))]">
                                            {count}
                                        </span>

                                        {[1, 5].map((n) => (
                                            <button
                                                key={n}
                                                type="button"
                                                onClick={() => handleCountChange(count + n)}
                                                className="px-3 py-2 border border-white/20 rounded-lg bg-white/5 hover:bg-white/15 transition-all duration-300"
                                            >
                                                +{n}
                                            </button>
                                        ))}

                                        <button
                                            type="button"
                                            onClick={() => handleCountChange(maxCount)}
                                            className="px-3 py-2 border border-white/20 rounded-lg bg-white/5 hover:bg-white/15 transition-all duration-300 text-[rgba(var(--app-fg-rgb),0.9)]"
                                        >
                                            Max
                                        </button>
                                    </div>

                                    <p className="text-xs text-[rgba(var(--app-fg-rgb),0.6)] mt-2">
                                        / {maxCount} words
                                    </p>
                                </div>

                                {/* TOGGLE */}
                                <div>
                                    <p className="text-sm text-[rgba(var(--app-fg-rgb),0.7)] mb-3">
                                        Shuffle
                                    </p>

                                    <button
                                        type="button"
                                        onClick={() => setShuffle(!shuffle)}
                                        className={`inline-flex items-center gap-3 px-4 py-2 rounded-full border transition-all duration-300 ${
                                            shuffle
                                                ? 'bg-white/15 border-white/40'
                                                : 'bg-white/5 border-white/20 hover:bg-white/10'
                                        }`}
                                    >
                                        <span
                                            className={`w-2.5 h-2.5 rounded-full ${
                                                shuffle ? 'bg-emerald-300' : 'bg-white/60'
                                            }`}
                                        />
                                        <span className="text-sm font-semibold text-[rgb(var(--app-fg-rgb))]">
                                            {shuffle ? 'On' : 'Off'}
                                        </span>
                                    </button>
                                </div>
                            </div>
                        </section>

                        {/* START */}
                        <button
                            type="button"
                            onClick={() => onStartQuiz({mode, count, shuffle})}
                            className="backdrop-blur-xl w-full flex items-center justify-center gap-2 bg-white/10 rounded-xl border border-white/20 p-5 hover:bg-white/20 transition-all duration-300 font-bold text-lg text-[rgb(var(--app-fg-rgb))]"
                        >
                            Start Quiz{' '}
                            <span className="text-[rgba(var(--app-fg-rgb),0.7)]">→</span>
                        </button>
                    </>
                ) : (
                    <div className="backdrop-blur-xl bg-white/10 rounded-xl border border-white/20 p-10 text-center text-[rgba(var(--app-fg-rgb),0.7)]">
                        <div className="text-4xl mb-3">📚</div>
                        <p className="text-[rgb(var(--app-fg-rgb))] font-bold">
                            Upload an Excel file to start
                        </p>
                        <p className="text-xs mt-1">Must include 2 columns: Word & Meaning</p>
                    </div>
                )}
            </div>
        </div>
    )
}
