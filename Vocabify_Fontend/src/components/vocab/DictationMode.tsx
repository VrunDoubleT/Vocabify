import {useState, useEffect, useRef, useCallback} from 'react'
import type {KeyboardEvent} from 'react'
import {speak} from '../../utils'

type Question = {
    word: string
    meaning: string
}

type AnswerPayload = {
    correct: boolean
    answer: string
    skipped: boolean
}

type DictationModeProps = {
    question: Question
    onAnswer: (payload: AnswerPayload) => void
    onSkip: () => void
    voice?: SpeechSynthesisVoice | null
}

export default function DictationMode({question, onAnswer, onSkip, voice}: DictationModeProps) {
    const [input, setInput] = useState<string>('')
    const [correct, setCorrect] = useState<boolean>(false)
    const [attempted, setAttempted] = useState<boolean>(false)
    const [revealed, setRevealed] = useState<boolean>(false)

    const inputRef = useRef<HTMLInputElement | null>(null)

    useEffect(() => {
        setInput('')
        setCorrect(false)
        setAttempted(false)
        setRevealed(false)

        const timer = setTimeout(() => {
            speak(question.word, 0.9, voice)
            inputRef.current?.focus()
        }, 400)

        return () => clearTimeout(timer)
    }, [question, voice])

    const normalize = (s: string): string =>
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
    }, [input, question.word, voice])

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') handleCheck()
    }

    return (
        <div className="quiz-mode listen-mode">
            <div className="question-label">LISTEN AND TYPE</div>

            <div className="listen-card" onClick={() => speak(question.word, 0.9, voice)}>
                <div className="sound-waves">
                    <span />
                    <span />
                    <span />
                    <span />
                    <span />
                </div>
                <div className="listen-hint">Click to replay</div>
            </div>

            <div className={`input-wrap ${correct ? 'correct' : ''}`}>
                <input
                    ref={inputRef}
                    className="type-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={attempted ? 'Try again...' : 'Type what you hear...'}
                    disabled={correct}
                    autoComplete="off"
                    spellCheck={false}
                />
                {correct && <div className="input-indicator">✓</div>}
            </div>

            {attempted && !correct && (
                <div className="reveal-section">
                    {!revealed ? (
                        <button className="btn-reveal" onClick={() => setRevealed(true)}>
                            👁 Show answer
                        </button>
                    ) : (
                        <div className="reveal-box">
                            <div className="reveal-row">
                                <span className="reveal-label">Answer:</span>
                                <strong className="reveal-word">{question.word}</strong>
                            </div>
                            <div className="reveal-row">
                                <span className="reveal-label">Meaning:</span>
                                <span className="reveal-meaning">{question.meaning}</span>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {correct && (
                <div
                    className="answer-reveal"
                    style={{
                        borderColor: 'rgba(77,217,160,0.2)',
                        background: 'rgba(77,217,160,0.05)'
                    }}
                >
                    Meaning: <strong>{question.meaning}</strong>
                </div>
            )}

            <div className="action-row">
                {!correct ? (
                    <>
                        <button className="btn-skip" onClick={onSkip}>
                            Skip
                        </button>
                        <button
                            className="btn-check"
                            onClick={handleCheck}
                            disabled={!input.trim()}
                        >
                            Check →
                        </button>
                    </>
                ) : (
                    <button
                        className="btn-next"
                        onClick={() =>
                            onAnswer({
                                correct: true,
                                answer: input,
                                skipped: false
                            })
                        }
                    >
                        Next →
                    </button>
                )}
            </div>
        </div>
    )
}
