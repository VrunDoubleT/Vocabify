import {useState} from 'react'
import type {ResultItem} from '../../types/vocab.type'

interface Props {
    results: ResultItem[]
    onRestart: () => void
    onRetry: () => void
}

export default function VocabResultScreen({results, onRestart, onRetry}: Props) {
    const [showDetails, setShowDetails] = useState<boolean>(false)

    const total = results.length
    const correct = results.filter((r) => r.correct).length
    const wrong = results.filter((r) => !r.correct && !r.skipped).length
    const skipped = results.filter((r) => r.skipped).length
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0

    const grade =
        pct >= 90
            ? {label: 'Excellent', icon: '🏆', color: '#f0b429'}
            : pct >= 75
              ? {label: 'Great', icon: '⭐', color: '#4dd9a0'}
              : pct >= 50
                ? {label: 'Good', icon: '💪', color: '#7c6af7'}
                : {label: 'Keep going', icon: '📖', color: '#ff5a7e'}

    const wrongItems = results.filter((r) => !r.correct)

    return (
        <div className="result-screen">
            <div className="result-bg" />

            <div className="result-content">
                {/* SCORE */}
                <div className="score-card">
                    <div className="grade-icon">{grade.icon}</div>

                    <div className="grade-label" style={{color: grade.color}}>
                        {grade.label}
                    </div>

                    <div className="score-pct" style={{color: grade.color}}>
                        {pct}%
                    </div>

                    <div className="score-fraction">
                        {correct} / {total} correct
                    </div>

                    {/* BREAKDOWN */}
                    <div className="score-breakdown">
                        <div className="breakdown-item">
                            <span className="bd-icon correct">✓</span>
                            <span className="bd-label">Correct</span>
                            <span className="bd-val correct">{correct}</span>
                        </div>

                        <div className="breakdown-item">
                            <span className="bd-icon wrong">✗</span>
                            <span className="bd-label">Wrong</span>
                            <span className="bd-val wrong">{wrong}</span>
                        </div>

                        <div className="breakdown-item">
                            <span className="bd-icon skip">→</span>
                            <span className="bd-label">Skipped</span>
                            <span className="bd-val skip">{skipped}</span>
                        </div>
                    </div>

                    {/* PROGRESS RING */}
                    <svg className="progress-ring" viewBox="0 0 120 120">
                        <circle
                            cx="60"
                            cy="60"
                            r="50"
                            fill="none"
                            stroke="rgba(255,255,255,0.05)"
                            strokeWidth="8"
                        />
                        <circle
                            cx="60"
                            cy="60"
                            r="50"
                            fill="none"
                            stroke={grade.color}
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={`${2 * Math.PI * 50}`}
                            strokeDashoffset={`${2 * Math.PI * 50 * (1 - pct / 100)}`}
                            transform="rotate(-90 60 60)"
                            style={{transition: 'stroke-dashoffset 1s ease'}}
                        />
                    </svg>
                </div>

                {/* REVIEW */}
                {wrongItems.length > 0 && (
                    <div className="review-section">
                        <button
                            className="review-toggle"
                            onClick={() => setShowDetails(!showDetails)}
                        >
                            <span>📋 Review mistakes ({wrongItems.length})</span>
                            <span>{showDetails ? '▲' : '▼'}</span>
                        </button>

                        {showDetails && (
                            <div className="review-list">
                                {wrongItems.map((r, i) => (
                                    <div
                                        key={i}
                                        className={`review-item ${r.skipped ? 'skipped' : 'wrong'}`}
                                    >
                                        <div className="review-word">{r.word.word}</div>
                                        <div className="review-meaning">{r.word.meaning}</div>

                                        {r.answer && !r.skipped && (
                                            <div className="review-answer">
                                                Your answer: <em>{r.answer}</em>
                                            </div>
                                        )}

                                        {r.skipped && (
                                            <div className="review-answer skipped-label">
                                                Skipped
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* ACTIONS */}
                <div className="result-actions">
                    <button className="btn-retry" onClick={onRetry}>
                        🔄 Retry
                    </button>

                    <button className="btn-home" onClick={onRestart}>
                        🏠 Home
                    </button>
                </div>
            </div>
        </div>
    )
}
