import {useCallback, useEffect, useRef, useState} from 'react'
import type {AnswerResult, Word} from '../../types/vocab.type'
import {speak} from '../../utils'

interface ModeProps {
    question: Word
    onAnswer: (r: AnswerResult) => void
    onSkip: () => void
    voice: SpeechSynthesisVoice | null
}

export function TypeMode({question, onAnswer, onSkip, voice}: ModeProps) {
    const [input, setInput] = useState<string>('')
    const [correct, setCorrect] = useState(false)
    const [attempted, setAttempted] = useState(false)
    const [revealed, setRevealed] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        setInput('')
        setCorrect(false)
        setAttempted(false)
        setRevealed(false)

        const t = setTimeout(() => {
            speak(question.word, 0.9, voice)
            inputRef.current?.focus()
        }, 400)

        return () => clearTimeout(t)
    }, [question, voice])

    const normalize = (s: string) =>
        s
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, '')

    const handleCheck = useCallback(() => {
        if (!input.trim()) return

        const isCorrect = normalize(input) === normalize(question.word)

        if (isCorrect) {
            setCorrect(true)
            speak(question.word, 0.9, voice)
        } else {
            setAttempted(true)
            setInput('')
            speak(question.word, 0.9, voice)
            inputRef.current?.focus()
        }
    }, [input, question, voice])

    return (
        <div className="backdrop-blur-xl bg-white/10 rounded-xl border border-white/20 p-6">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-[rgba(var(--app-fg-rgb),0.7)] text-xs tracking-widest font-bold">
                        MEANING
                    </p>
                    <p className="text-[rgb(var(--app-fg-rgb))] font-semibold mt-1">
                        {question.meaning}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => speak(question.word, 0.9, voice)}
                    className="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 transition-all duration-300"
                    aria-label="Speak"
                    title="Speak"
                >
                    🔊
                </button>
            </div>

            <div className="mt-5">
                <label className="block text-sm text-[rgba(var(--app-fg-rgb),0.7)] mb-2">
                    Your answer
                </label>
                <input
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCheck()}
                    placeholder="Type the word..."
                    className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-[rgb(var(--app-fg-rgb))] placeholder:text-[rgba(var(--app-fg-rgb),0.5)] focus:outline-none focus:ring-2 focus:ring-white/30"
                />
            </div>

            <div className="mt-5 flex flex-wrap gap-3 items-center justify-between">
                <div className="flex flex-wrap gap-3">
                    {!correct && (
                        <>
                            <button
                                type="button"
                                onClick={onSkip}
                                className="px-4 py-2 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 transition-all duration-300 text-[rgb(var(--app-fg-rgb))] font-semibold"
                            >
                                Skip
                            </button>
                            <button
                                type="button"
                                onClick={handleCheck}
                                className="px-4 py-2 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 transition-all duration-300 text-[rgb(var(--app-fg-rgb))] font-semibold"
                            >
                                Check
                            </button>
                        </>
                    )}

                    {correct && (
                        <button
                            type="button"
                            onClick={() => onAnswer({correct: true, answer: input, skipped: false})}
                            className="px-4 py-2 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 transition-all duration-300 text-[rgb(var(--app-fg-rgb))] font-semibold"
                        >
                            Next{' '}
                            <span className="text-[rgba(var(--app-fg-rgb),0.7)]">→</span>
                        </button>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    {attempted && !correct && (
                        <button
                            type="button"
                            onClick={() => setRevealed(true)}
                            className="text-sm text-[rgba(var(--app-fg-rgb),0.8)] hover:text-[rgb(var(--app-fg-rgb))] transition-colors"
                        >
                            Show answer
                        </button>
                    )}

                    {revealed && (
                        <span className="text-sm px-3 py-1 rounded-lg border border-white/20 bg-white/5 text-[rgb(var(--app-fg-rgb))]">
                            {question.word}
                        </span>
                    )}
                </div>
            </div>
        </div>
    )
}
