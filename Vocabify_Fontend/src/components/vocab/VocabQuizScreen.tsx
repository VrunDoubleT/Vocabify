import {useState, useEffect, useCallback} from 'react'
import type {AnswerResult, QuizConfig, Word} from '../../types/vocab.type'
import ListenMode from './ListenMode'
import FlashMode from './FlashMode'
import {TypeMode} from './TypeMode'
import DictationMode from './DictationMode'

interface Props {
    words: Word[]
    config: QuizConfig
    onFinish: (results: AnswerResult[]) => void
    onBack: () => void
}

/* ================= UTILS ================= */
function shuffle<T>(arr: T[]): T[] {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
}

export default function QuizScreen({words, config, onFinish, onBack}: Props) {
    const [queue, setQueue] = useState<Word[]>([])
    const [index, setIndex] = useState<number>(0)
    const [results, setResults] = useState<AnswerResult[]>([])
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
    const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null)

    useEffect(() => {
        const loadVoices = () => {
            const v = window.speechSynthesis.getVoices()
            setVoices(v)

            if (v.length && !selectedVoice) {
                setSelectedVoice(v.find((x) => x.lang.startsWith('en')) || v[0])
            }
        }

        loadVoices()
        window.speechSynthesis.onvoiceschanged = loadVoices
    }, [selectedVoice])

    useEffect(() => {
        let q = config.shuffle ? shuffle(words) : [...words]
        q = q.slice(0, config.count)

        setQueue(q)
        setIndex(0)
        setResults([])
    }, [words, config])

    const question = queue[index]

    const handleAnswer = useCallback(
        (result: AnswerResult) => {
            const newResults = [...results, {...result, word: question}]

            if (index + 1 >= queue.length) {
                onFinish(newResults)
            } else {
                setResults(newResults)
                setIndex((i) => i + 1)
            }
        },
        [results, index, queue, question, onFinish]
    )

    const handleSkip = () => {
        handleAnswer({correct: false, answer: '', skipped: true})
    }

    if (!question) return null

    return (
        <div
            className="w-full flex items-center justify-center mt-6 text-[rgb(var(--app-fg-rgb))]"
        >
            <div className="w-full max-w-6xl flex flex-col gap-6">
                <div className="backdrop-blur-xl bg-white/10 rounded-xl border border-white/20 p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={onBack}
                                className="px-4 py-2 rounded-xl border border-white/20 bg-white/5 hover:bg-white/15 transition-all duration-300 font-semibold"
                            >
                                ← Exit
                            </button>

                            <div className="hidden sm:block">
                                <p className="text-[rgb(var(--app-fg-rgb))] font-bold leading-tight">
                                    Vocab Quiz
                                </p>
                                <p className="text-[rgba(var(--app-fg-rgb),0.7)] text-xs">
                                    Mode:{' '}
                                    <span className="text-[rgba(var(--app-fg-rgb),0.9)]">
                                        {config.mode}
                                    </span>
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                            <div className="flex items-center justify-between sm:justify-start gap-3">
                                <span className="text-[rgba(var(--app-fg-rgb),0.7)] text-sm font-semibold">
                                    Progress
                                </span>
                                <span className="text-[rgb(var(--app-fg-rgb))] font-bold">
                                    {index + 1}/{queue.length}
                                </span>
                            </div>

                            <div className="flex items-center gap-3">
                                <span className="text-[rgba(var(--app-fg-rgb),0.7)] text-sm font-semibold">
                                    Voice
                                </span>
                                <select
                                    value={selectedVoice?.name || ''}
                                    onChange={(e) => {
                                        const v = voices.find((v) => v.name === e.target.value)
                                        setSelectedVoice(v || null)
                                    }}
                                    className="min-w-0 flex-1 sm:flex-none sm:w-[280px] rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-[rgb(var(--app-fg-rgb))] focus:outline-none focus:ring-2 focus:ring-white/30"
                                >
                                    {voices
                                        .filter((v) => v.lang.startsWith('en'))
                                        .map((v) => (
                                            <option
                                                key={v.name}
                                                value={v.name}
                                                className="text-black"
                                            >
                                                {v.name}
                                            </option>
                                        ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="mt-4 h-2 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                            className="h-full bg-white/40"
                            style={{
                                width: `${Math.round(((index + 1) / Math.max(1, queue.length)) * 100)}%`
                            }}
                        />
                    </div>
                </div>

                {config.mode === 'type' && (
                    <TypeMode
                        question={question}
                        onAnswer={handleAnswer}
                        onSkip={handleSkip}
                        voice={selectedVoice}
                    />
                )}

                {config.mode === 'listen' && (
                    <ListenMode
                        allWords={words}
                        question={question}
                        onAnswer={handleAnswer}
                        onSkip={handleSkip}
                        voice={selectedVoice}
                    />
                )}

                {config.mode === 'dictation' && (
                    <DictationMode
                        question={question}
                        onAnswer={handleAnswer}
                        onSkip={handleSkip}
                        voice={selectedVoice}
                    />
                )}

                {config.mode === 'flash' && (
                    <FlashMode
                        question={question}
                        onAnswer={handleAnswer}
                        onSkip={handleSkip}
                        voice={selectedVoice}
                    />
                )}
            </div>
        </div>
    )
}
