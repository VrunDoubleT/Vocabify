import {useState} from 'react'
import type {AnswerResult, Word} from '../../types/vocab.type'
import {speak} from '../../utils'

interface Props {
    question: Word
    onAnswer: (result: AnswerResult) => void
    onSkip: () => void
    voice: SpeechSynthesisVoice | null
}

export default function FlashMode({question, onAnswer, onSkip, voice}: Props) {
    const [flipped, setFlipped] = useState<boolean>(false)

    const handleFlip = () => {
        setFlipped(true)
        speak(question.word, 0.9, voice)
    }

    return (
        <div className="backdrop-blur-xl bg-white/10 rounded-xl border border-white/20 p-6">
            <p className="text-[rgba(var(--app-fg-rgb),0.7)] text-xs tracking-widest font-bold">
                FLASHCARD
            </p>

            <div className="mt-4">
                <div
                    role="button"
                    tabIndex={0}
                    aria-disabled={flipped}
                    onClick={!flipped ? handleFlip : undefined}
                    onKeyDown={(e) => {
                        if (flipped) return
                        if (e.key === 'Enter' || e.key === ' ') handleFlip()
                    }}
                    className={[
                        'w-full rounded-xl border border-white/20 bg-white/5',
                        'px-5 py-8 text-left transition-all duration-300',
                        'min-h-[220px]',
                        !flipped ? 'hover:bg-white/15 cursor-pointer' : 'cursor-default'
                    ].join(' ')}
                >
                    {/* 3D flip animation */}
                    <div style={{perspective: '1000px'}} className="relative h-full">
                        <div
                            className={[
                                'relative w-full h-full transition-transform duration-500 transform-gpu',
                                flipped
                                    ? '[transform:rotateY(180deg)]'
                                    : '[transform:rotateY(0deg)]'
                            ].join(' ')}
                            style={{transformStyle: 'preserve-3d'}}
                        >
                            {/* FRONT */}
                            <div
                                className={[
                                    'absolute inset-0 flex flex-col gap-2',
                                    'px-2 py-0',
                                    !flipped ? 'pointer-events-auto' : 'pointer-events-none'
                                ].join(' ')}
                                style={{backfaceVisibility: 'hidden'}}
                            >
                                <div>
                                    <div className="text-[rgba(var(--app-fg-rgb),0.7)] text-xs tracking-widest font-bold">
                                        MEANING
                                    </div>
                                    <div className="text-[rgb(var(--app-fg-rgb))] text-2xl font-bold leading-tight mt-1">
                                        {question.meaning}
                                    </div>
                                    <div className="text-[rgba(var(--app-fg-rgb),0.6)] text-sm mt-2">
                                        Tap to reveal the word
                                    </div>
                                </div>
                            </div>

                            {/* BACK */}
                            <div
                                className={[
                                    'absolute inset-0 flex flex-col gap-2',
                                    'px-2 py-0',
                                    flipped ? 'pointer-events-auto' : 'pointer-events-none',
                                    '[transform:rotateY(180deg)]'
                                ].join(' ')}
                                style={{backfaceVisibility: 'hidden'}}
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="text-[rgba(var(--app-fg-rgb),0.7)] text-xs tracking-widest font-bold">
                                            WORD
                                        </div>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                speak(question.word, 0.9, voice)
                                            }}
                                            className="px-3 py-2 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 transition-all duration-300 text-[rgb(var(--app-fg-rgb))] font-semibold whitespace-nowrap"
                                        >
                                            🔊 Pronounce
                                        </button>
                                    </div>

                                    <div className="text-[rgb(var(--app-fg-rgb))] text-3xl font-extrabold leading-tight mt-2">
                                        {question.word}
                                    </div>
                                    <div className="text-[rgba(var(--app-fg-rgb),0.6)] text-sm mt-1">
                                        Do you remember it?
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* VERDICT */}
            {flipped && (
                <div className="mt-6 rounded-xl border border-white/20 bg-white/5 p-4">
                    <div className="text-[rgba(var(--app-fg-rgb),0.8)] font-semibold text-sm">
                        Do you remember this word?
                    </div>
                    <div className="mt-3 flex flex-col sm:flex-row gap-3">
                        <button
                            type="button"
                            onClick={() => onAnswer({correct: false, answer: '', skipped: false})}
                            className="flex-1 px-4 py-3 rounded-xl border border-rose-300/60 bg-rose-400/10 hover:bg-rose-400/15 transition-all duration-300 text-[rgb(var(--app-fg-rgb))] font-semibold"
                        >
                            😕 Not yet
                        </button>
                        <button
                            type="button"
                            onClick={() => onAnswer({correct: true, answer: '', skipped: false})}
                            className="flex-1 px-4 py-3 rounded-xl border border-emerald-300/60 bg-emerald-400/10 hover:bg-emerald-400/15 transition-all duration-300 text-[rgb(var(--app-fg-rgb))] font-semibold"
                        >
                            😊 Got it
                        </button>
                    </div>
                </div>
            )}

            {/* ACTION */}
            {!flipped && (
                <div className="mt-5">
                    <button
                        type="button"
                        onClick={onSkip}
                        className="px-4 py-2 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 transition-all duration-300 text-[rgb(var(--app-fg-rgb))] font-semibold"
                    >
                        Skip
                    </button>
                </div>
            )}
        </div>
    )
}
