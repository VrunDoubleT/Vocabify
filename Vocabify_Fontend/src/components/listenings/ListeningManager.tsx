import React, {useCallback, useEffect, useState} from 'react'
import {
    ChevronDown,
    ChevronUp,
    Bookmark,
    Plus,
    Headphones,
    CheckCircle2,
    Circle
} from 'lucide-react'
import {useModal} from '../../contexts/ModalContext'
import {useNavigate} from 'react-router-dom'
import paragraphApi from '../../api/paragraphApi'
import ParagraphViewer from './ParagraphViewer'

interface Paragraph {
    id: number
    title: string
    difficulty: number
    completed: number
    totalSentences: number
    reviewCount: number
}

interface Topic {
    id: number
    title: string
    color: string
    paragraphs: Paragraph[]
}

const ListeningManager: React.FC = () => {
    const {openModal} = useModal()
    const navigate = useNavigate()
    const [topics, setTopics] = useState<Topic[]>([])

    const [expandedTopics, setExpandedTopics] = useState<Set<number>>(new Set())

    const toggleTopic = (topicId: number) => {
        const newExpanded = new Set(expandedTopics)
        if (newExpanded.has(topicId)) {
            newExpanded.delete(topicId)
        } else {
            newExpanded.add(topicId)
        }
        setExpandedTopics(newExpanded)
    }

    const getDifficultyLabel = (difficulty: number) => {
        const labels = ['Easy', 'Medium', 'Hard']
        return labels[difficulty - 1] || 'Easy'
    }

    const getDifficultyColor = (difficulty: number) => {
        const colors = ['text-green-400', 'text-yellow-400', 'text-red-400']
        return colors[difficulty - 1] || 'text-green-400'
    }

    const handleClickPraticeButton = useCallback((pid: number) => {
        navigate(`/listening-manager/listening-practice?pid=${pid}`)
    }, [])

    const handleOpenCreateModal = useCallback(() => {
        navigate('/listening-manager/listening-creator')
    }, [])

    const handleClickViewListening = useCallback((id: number) => {
        openModal(<ParagraphViewer id={id} />)
    }, [])

    const handleToggleCompleted = useCallback(async (id: number) => {
        const res = await paragraphApi.toggleCompleted(id)
        setTopics((prevTopics) =>
            prevTopics.map((topic) => {
                if (topic.id !== res.data.topicId) {
                    return topic
                }
                return {
                    ...topic,
                    paragraphs: topic.paragraphs.map((paragraph) =>
                        paragraph.id === res.data.id ? res.data : paragraph
                    )
                }
            })
        )
    }, [])

    useEffect(() => {
        const fetchData = async () => {
            const res = await paragraphApi.getAll()
            if (res.success) {
                setTopics(res.data)
            }
        }
        fetchData()
    }, [])

    return (
        <div className="flex items-center justify-center relative">
            {/* Main container */}
            <div className="w-full max-w-5xl">
                {/* Header */}
                <div className="backdrop-blur-xl bg-white/10 rounded-xl border border-white/20 p-4 mb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-[rgb(var(--app-fg-rgb))] mb-1 drop-shadow-lg">
                                Listening Management
                            </h1>
                            <p className="text-[rgba(var(--app-fg-rgb),0.7)] text-sm drop-shadow">
                                Practice & Track Your Listening Progress
                            </p>
                        </div>
                        <button
                            onClick={handleOpenCreateModal}
                            className="backdrop-blur-xl cursor-pointer bg-white/20 hover:bg-white/30 rounded-lg h-10 px-4 border border-white/30 transition-all duration-300 hover:scale-105 flex items-center gap-2"
                        >
                            <Plus className="w-4 h-4 text-[rgb(var(--app-fg-rgb))]" strokeWidth={2.5} />
                            <span className="text-[rgb(var(--app-fg-rgb))] font-semibold text-sm">
                                Add Paragraph
                            </span>
                        </button>
                    </div>
                </div>

                {/* Topics List */}
                <div className="space-y-4">
                    {topics.map((topic) => {
                        const isExpanded = expandedTopics.has(topic.id)
                        const completedCount = topic.paragraphs.filter((p) => p.completed).length
                        const totalCount = topic.paragraphs.length

                        return (
                            <div
                                key={topic.id}
                                className="backdrop-blur-xl bg-white/10 rounded-xl border border-white/20 overflow-hidden transition-all duration-300"
                            >
                                {/* Topic Header */}
                                <div
                                    onClick={() => toggleTopic(topic.id)}
                                    className="flex items-center justify-between p-5 cursor-pointer hover:bg-white/5 transition-all duration-200"
                                >
                                    <div className="flex items-center gap-4 flex-1">
                                        {/* Color bar & Icon */}
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="w-1 h-12 rounded-full"
                                                style={{backgroundColor: topic.color}}
                                            ></div>
                                            <Bookmark
                                                className="w-7 h-7 flex-shrink-0"
                                                style={{color: topic.color}}
                                                fill={topic.color}
                                            />
                                        </div>

                                        {/* Topic Info */}
                                        <div className="flex flex-col flex-1">
                                            <h3 className="text-xl font-semibold text-[rgb(var(--app-fg-rgb))] leading-snug">
                                                {topic.title}
                                            </h3>
                                            <p className="text-sm text-[rgba(var(--app-fg-rgb),0.7)]">
                                                {completedCount}/{totalCount} completed •{' '}
                                                {topic.paragraphs.length} paragraphs
                                            </p>
                                        </div>

                                        {/* Progress bar */}
                                        <div className="w-32 h-2 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className="h-full rounded-full transition-all duration-500"
                                                style={{
                                                    backgroundColor: topic.color,
                                                    width: `${(completedCount / totalCount) * 100}%`
                                                }}
                                            ></div>
                                        </div>
                                    </div>

                                    {/* Expand icon */}
                                    <div className="ml-4">
                                        {isExpanded ? (
                                            <ChevronUp className="w-6 h-6 text-[rgb(var(--app-fg-rgb))]" />
                                        ) : (
                                            <ChevronDown className="w-6 h-6 text-[rgb(var(--app-fg-rgb))]" />
                                        )}
                                    </div>
                                </div>

                                {/* Paragraphs List (Expandable) */}
                                {isExpanded && (
                                    <div className="border-t border-white/10">
                                        {topic.paragraphs.map((paragraph) => (
                                            <div
                                                key={paragraph.id}
                                                className="flex items-center gap-4 p-4 hover:bg-white/5 transition-all duration-200 border-b border-white/5 last:border-b-0"
                                            >
                                                {/* Checkbox */}
                                                <button
                                                    onClick={() => {}}
                                                    className="flex-shrink-0"
                                                >
                                                    {paragraph.completed ? (
                                                        <div
                                                            className="cursor-pointer"
                                                            onClick={() =>
                                                                handleToggleCompleted(paragraph.id)
                                                            }
                                                        >
                                                            <CheckCircle2 className="w-6 h-6 text-green-400" />
                                                        </div>
                                                    ) : (
                                                        <div
                                                            className="cursor-pointer"
                                                            onClick={() =>
                                                                handleToggleCompleted(paragraph.id)
                                                            }
                                                        >
                                                            <Circle className="w-6 h-6 text-[rgba(var(--app-fg-rgb),0.4)] hover:text-[rgba(var(--app-fg-rgb),0.6)]" />
                                                        </div>
                                                    )}
                                                </button>

                                                {/* Paragraph info */}
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Headphones className="w-4 h-4 text-[rgba(var(--app-fg-rgb),0.6)]" />
                                                        <h4
                                                            className={`font-medium ${
                                                                paragraph.completed
                                                                    ? 'text-[rgba(var(--app-fg-rgb),0.5)] line-through'
                                                                    : 'text-[rgb(var(--app-fg-rgb))]'
                                                            }`}
                                                        >
                                                            {paragraph.title}
                                                        </h4>
                                                    </div>
                                                    <div className="flex items-center gap-3 text-xs text-[rgba(var(--app-fg-rgb),0.6)]">
                                                        <span
                                                            className={getDifficultyColor(
                                                                paragraph.difficulty
                                                            )}
                                                        >
                                                            {getDifficultyLabel(
                                                                paragraph.difficulty
                                                            )}
                                                        </span>
                                                        <span>•</span>
                                                        <span>
                                                            {paragraph.totalSentences} sentences
                                                        </span>
                                                        <span>•</span>
                                                        <span>
                                                            Reviewed {paragraph.reviewCount}x
                                                        </span>
                                                    </div>
                                                </div>

                                                {/* Action buttons */}
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() =>
                                                            handleClickViewListening(paragraph.id)
                                                        }
                                                        className="backdrop-blur-lg cursor-pointer hover:bg-white/20 rounded-lg px-6 py-2 border border-white/20 transition-all duration-200"
                                                    >
                                                        <span className="text-[rgb(var(--app-fg-rgb))] text-sm font-medium">
                                                            View
                                                        </span>
                                                    </button>
                                                    <button
                                                        onClick={() =>
                                                            handleClickPraticeButton(paragraph.id)
                                                        }
                                                        className="backdrop-blur-lg cursor-pointer hover:bg-white/20 rounded-lg px-4 py-2 border border-white/20 transition-all duration-200"
                                                        style={{
                                                            backgroundColor: `${topic.color}20`,
                                                            borderColor: topic.color
                                                        }}
                                                    >
                                                        <span className="text-[rgb(var(--app-fg-rgb))] text-sm font-medium">
                                                            Practice
                                                        </span>
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

export default ListeningManager
