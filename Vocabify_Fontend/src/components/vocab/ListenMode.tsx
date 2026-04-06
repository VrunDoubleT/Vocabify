import {useEffect, useState} from 'react'
import type {AnswerResult, Word} from '../../types/vocab.type'
import {shuffle, speak} from '../../utils'

interface Props {
    question: Word
    allWords: Word[]
    onAnswer: (result: AnswerResult) => void
    onSkip: () => void
    voice: SpeechSynthesisVoice | null
}

export default function ListenMode({question, allWords, onAnswer, onSkip, voice}: Props) {
    const [options, setOptions] = useState<Word[]>([])
    const [selected, setSelected] = useState<Word | null>(null)
    const [revealed, setRevealed] = useState<boolean>(false)

    useEffect(() => {
        const others = allWords.filter((w) => w.id !== question.id)
        const picked = shuffle(others).slice(0, 3)
        const opts = shuffle([question, ...picked])

        setOptions(opts)
        setSelected(null)
        setRevealed(false)

        const t = setTimeout(() => {
            speak(question.word, 0.9, voice)
        }, 400)

        return () => clearTimeout(t)
    }, [question, allWords, voice])

    const handleSelect = (opt: Word) => {
        if (revealed) return
        setSelected(opt)
        setRevealed(true)
    }

    const handleNext = () => {
        const correct = selected?.id === question.id

        onAnswer({
            correct: !!correct,
            answer: selected?.meaning || '',
            skipped: false
        })
    }

    return (
        <div className="backdrop-blur-xl bg-white/10 rounded-xl border border-white/20 p-6">
            <p className="text-[rgba(var(--app-fg-rgb),0.7)] text-xs tracking-widest font-bold">
                LISTEN & CHOOSE
            </p>

            <div className="mt-4">
                <button
                    type="button"
                    onClick={() => speak(question.word, 0.9, voice)}
                    className="w-full rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 transition-all duration-300 cursor-pointer p-5"
                    aria-label="Replay audio"
                    title="Replay audio"
                >
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-end gap-2">
                            <span className="w-2 h-3 bg-white/30 rounded-full animate-pulse" />
                            <span
                                className="w-2 h-5 bg-white/30 rounded-full animate-pulse"
                                style={{animationDelay: '120ms'}}
                            />
                            <span
                                className="w-2 h-7 bg-white/30 rounded-full animate-pulse"
                                style={{animationDelay: '240ms'}}
                            />
                            <span
                                className="w-2 h-5 bg-white/30 rounded-full animate-pulse"
                                style={{animationDelay: '360ms'}}
                            />
                            <span
                                className="w-2 h-3 bg-white/30 rounded-full animate-pulse"
                                style={{animationDelay: '480ms'}}
                            />
                        </div>

                        <div className="text-right">
                            <div className="text-[rgb(var(--app-fg-rgb))] font-semibold">
                                Tap to replay
                            </div>
                            <div className="text-[rgba(var(--app-fg-rgb),0.6)] text-xs mt-1">
                                Voice: {voice ? voice.name : 'default'}
                            </div>
                        </div>
                    </div>
                </button>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {options.map((opt, i) => {
                    const letter = ['A', 'B', 'C', 'D'][i] || '?'

                    const isCorrect = revealed && opt.id === question.id
                    const isWrongSelected =
                        revealed && opt.id === selected?.id && opt.id !== question.id
                    const isSelected = !revealed && opt.id === selected?.id

                    const base =
                        'w-full rounded-xl border bg-white/5 px-4 py-3 text-left flex items-center gap-3 transition-all duration-300'

                    const border = isCorrect
                        ? 'border-emerald-300/60'
                        : isWrongSelected
                          ? 'border-rose-300/60'
                          : isSelected
                            ? 'border-cyan-300/60'
                            : 'border-white/20'

                    const bg = isCorrect
                        ? 'bg-emerald-400/10'
                        : isWrongSelected
                          ? 'bg-rose-400/10'
                          : isSelected
                            ? 'bg-cyan-400/10'
                            : 'hover:bg-white/15 cursor-pointer'

                    const cursor = revealed ? 'cursor-default' : 'cursor-pointer'

                    return (
                        <button
                            key={opt.id}
                            type="button"
                            className={`${base} ${border} ${bg} ${cursor}`}
                            onClick={() => handleSelect(opt)}
                        >
                            <span
                                className={`shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-xl border bg-white/5 ${revealed ? 'border-white/10' : 'border-white/20'} text-[rgba(var(--app-fg-rgb),0.9)] font-semibold`}
                            >
                                {letter}
                            </span>
                            <span className="text-[rgb(var(--app-fg-rgb))] font-semibold">
                                {opt.word}
                            </span>
                        </button>
                    )
                })}
            </div>

            <div className="mt-6 flex flex-wrap gap-4 items-center justify-between">
                {revealed ? (
                    <div className="text-[rgba(var(--app-fg-rgb),0.8)] text-sm">
                        Meaning:{' '}
                        <span className="text-[rgb(var(--app-fg-rgb))] font-semibold">
                            {question.meaning}
                        </span>
                    </div>
                ) : (
                    <div />
                )}

                {!revealed ? (
                    <button
                        type="button"
                        onClick={onSkip}
                        className="px-4 py-2 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 transition-all duration-300 text-[rgb(var(--app-fg-rgb))] font-semibold"
                    >
                        Skip
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={handleNext}
                        className="px-4 py-2 rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 transition-all duration-300 text-[rgb(var(--app-fg-rgb))] font-semibold"
                    >
                        Next <span className="text-[rgba(var(--app-fg-rgb),0.7)]">→</span>
                    </button>
                )}
            </div>
        </div>
    )
}
