import {useCallback, useEffect, useMemo, useRef, useState} from 'react'
import {Eye, Plus, ChevronDown, Bookmark} from 'lucide-react'
import type {ITopic} from '../../types/topics.type'
import {Dropdown, DropdownItem, DropdownMenu} from '../common/Dropdown'
import topicApi from '../../api/topicApi'
import type {ICommonResponse, IGetAllTopicResponse} from '../../types/response.type'
import paragraphApi from '../../api/paragraphApi'
import {useNotification} from '../../contexts/NotificationContext'

interface FormData {
    title: string
    content: string
    topicId: number | null
}

type FocusedField = 'title' | 'content' | null

export default function ListeningCreator() {
    const {showNotification} = useNotification()
    const [formData, setFormData] = useState<FormData>({
        title: '',
        content: '',
        topicId: null
    })
    const [showPreview, setShowPreview] = useState<boolean>(false)
    const [focusedField, setFocusedField] = useState<FocusedField>(null)
    const [topics, setTopics] = useState<ITopic[]>([])
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const selectedTopic = useMemo(
        () => topics.find((topic) => topic.id === formData.topicId),
        [formData.topicId, topics]
    )

    const getSentences = (text: string): string[] => {
        if (!text.trim()) return []
        return text.split(/(?<=[.!?,])(?:\s+|\n+)/).filter((sentence) => sentence.trim().length > 0)
    }

    const sentences: string[] = getSentences(formData.content)

    // Automatically adjust the height of the textarea
    const adjustTextareaHeight = useCallback(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto'
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
        }
    }, [])

    // Adjust height when content changes
    useEffect(() => {
        adjustTextareaHeight()
    }, [formData.content, adjustTextareaHeight])

    useEffect(() => {
        const fetchTopics = async () => {
            const response: IGetAllTopicResponse = await topicApi.getAll()
            if (response.success) {
                setTopics(response.topics)
            }
        }
        fetchTopics()
    }, [])

    const handleSubmit = async () => {
        if (formData.title.trim() && formData.content.trim() && formData.topicId) {
            const dataConvert = {
                topic_id: formData.topicId,
                title: formData.title,
                text: formData.content
            }
            const response: ICommonResponse = await paragraphApi.create(dataConvert)
            showNotification(response.success ? 'success' : 'error', response.message)
            setFormData({
                title: '',
                content: '',
                topicId: null
            })
        }
    }

    const handlePreview = (): void => {
        setShowPreview(!showPreview)
    }

    const handleTopicSelect = (topicId: number): void => {
        setFormData({...formData, topicId})
    }

    const getSentenceColor = (index: number): string => {
        const colors: string[] = [
            'from-slate-600/30 to-slate-700/30 border-slate-500/40',
            'from-gray-600/30 to-gray-700/30 border-gray-500/40',
            'from-zinc-600/30 to-zinc-700/30 border-zinc-500/40',
            'from-neutral-600/30 to-neutral-700/30 border-neutral-500/40',
            'from-stone-600/30 to-stone-700/30 border-stone-500/40',
            'from-slate-500/30 to-slate-600/30 border-slate-400/40'
        ]
        return colors[index % colors.length]
    }

    return (
        <div className="flex w-full flex-col items-center justify-center text-center">
            <div className="w-full max-w-5xl flex flex-col">
                <div className="backdrop-blur-xl flex flex-col gap-2 bg-white/10 rounded-xl border border-white/20 p-8 flex-1 min-h-0">
                    <h2 className="text-3xl font-bold text-[rgb(var(--app-fg-rgb))] text-center">
                        Create Listening Exercise
                    </h2>

                    {/* Title Input */}
                    <div className="">
                        <label className="block text-[rgb(var(--app-fg-rgb))] text-left mb-2 text-sm font-medium">
                            Title
                        </label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({...formData, title: e.target.value})}
                            onFocus={() => setFocusedField('title')}
                            onBlur={() => setFocusedField(null)}
                            placeholder="Enter exercise title..."
                            className={`w-full px-4 py-3 rounded-lg bg-white/5 border
                                ${focusedField === 'title' ? 'border-white/40' : 'border-white/20'}
                                text-[rgb(var(--app-fg-rgb))] placeholder:text-[rgba(var(--app-fg-rgb),0.5)] focus:outline-none transition-all duration-200`}
                        />
                    </div>

                    {/* Topic Selection */}
                    <div className="w-full">
                        <label className="block text-[rgb(var(--app-fg-rgb))] text-left mb-2 text-sm font-medium">
                            Topic
                        </label>
                        <Dropdown
                            className="w-full"
                            trigger={
                                <button
                                    type="button"
                                    className={`w-full px-4 py-3 rounded-lg border border-white/20 bg-white/5 text-left flex items-center justify-between transition-all duration-200 text-[rgb(var(--app-fg-rgb))] hover:bg-white/10`}
                                >
                                    <div className="flex items-center gap-3">
                                        {selectedTopic ? (
                                            <>
                                                <Bookmark
                                                    className="w-5 h-5 flex-shrink-0"
                                                    style={{color: selectedTopic.color}}
                                                    fill={selectedTopic.color}
                                                />
                                                <span>{selectedTopic.title}</span>
                                            </>
                                        ) : (
                                            <span className="text-[rgba(var(--app-fg-rgb),0.5)]">
                                                Select a topic...
                                            </span>
                                        )}
                                    </div>
                                    <ChevronDown
                                        className={`w-5 h-5 transition-transform duration-200`}
                                    />
                                </button>
                            }
                        >
                            <DropdownMenu className="max-h-[240px] overflow-y-auto custom-scroll">
                                {topics.map((topic) => (
                                    <DropdownItem
                                        key={topic.id}
                                        onClick={() => handleTopicSelect(topic.id)}
                                        className="flex items-center gap-3"
                                    >
                                        <div className="flex items-center gap-4">
                                            <Bookmark
                                                className="w-6 h-6 flex-shrink-0"
                                                style={{color: topic.color}}
                                                fill={topic.color}
                                            />
                                            <div className="flex-1">
                                                <div className="text-[rgb(var(--app-fg-rgb))] font-medium">
                                                    {topic.title}
                                                </div>
                                                <div className="text-[rgba(var(--app-fg-rgb),0.6)] text-xs">
                                                    {topic.paragraph_count} paragraphs
                                                </div>
                                            </div>
                                        </div>
                                    </DropdownItem>
                                ))}
                            </DropdownMenu>
                        </Dropdown>
                    </div>

                    {/* Content Textarea */}
                    <div className="">
                        <label className="block text-[rgb(var(--app-fg-rgb))] text-left mb-2 text-sm font-medium">
                            Content (Paragraph)
                        </label>
                        <textarea
                            ref={textareaRef}
                            value={formData.content}
                            onChange={(e) => setFormData({...formData, content: e.target.value})}
                            onFocus={() => setFocusedField('content')}
                            onBlur={() => setFocusedField(null)}
                            placeholder="Enter the listening content... Sentences will be automatically separated."
                            className={`w-full hide-scroll px-4 py-3 rounded-lg bg-white/5 border min-h-[120px] max-h-[300px]
                                ${
                                    focusedField === 'content'
                                        ? 'border-white/40'
                                        : 'border-white/20'
                                }
                                text-[rgb(var(--app-fg-rgb))] placeholder:text-[rgba(var(--app-fg-rgb),0.5)] focus:outline-none transition-all duration-200 resize-none overflow-y-auto`}
                        />
                        <div className="mt-2 text-sm text-[rgba(var(--app-fg-rgb),0.6)]">
                            {sentences.length} sentence(s) detected
                        </div>
                    </div>

                    {/* Preview Section */}
                    {showPreview && formData.content.trim() && (
                        <div className="flex-1 flex flex-col animate-fadeIn min-h-0">
                            <label className="block text-[rgb(var(--app-fg-rgb))] text-left text-sm font-medium mb-2">
                                Preview
                            </label>
                            <div className="backdrop-blur-xl bg-black/20 rounded-lg border border-white/10 p-6">
                                {sentences.length > 0 ? (
                                    <div className="space-y-2">
                                        {sentences.map((sentence, index) => (
                                            <div
                                                key={index}
                                                className={`bg-gradient-to-r ${getSentenceColor(
                                                    index
                                                )} backdrop-blur-sm rounded-md p-3 border transition-all duration-200 hover:scale-[1.01]`}
                                            >
                                                <div className="flex items-start gap-2">
                                                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-white/15 flex items-center justify-center text-[rgb(var(--app-fg-rgb))] font-medium text-xs">
                                                        {index + 1}
                                                    </span>
                                                    <p className="text-[rgba(var(--app-fg-rgb),0.9)] leading-relaxed flex-1 text-sm">
                                                        {sentence}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-[rgba(var(--app-fg-rgb),0.5)] text-center">
                                        No content to preview
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Buttons */}
                    <div className="flex gap-3 mt-4 flex-shrink-0">
                        <button
                            onClick={handlePreview}
                            disabled={!formData.content.trim()}
                            className="flex-1 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer px-6 py-3 rounded-lg bg-white/5 border border-white/20 text-[rgb(var(--app-fg-rgb))] hover:bg-white/10 transition-all duration-200 flex items-center justify-center gap-2"
                        >
                            <Eye className="w-5 h-5" strokeWidth={2.5} />
                            <span className="font-semibold">
                                {showPreview ? 'Hide Preview' : 'Preview'}
                            </span>
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={
                                !formData.title.trim() ||
                                !formData.content.trim() ||
                                !formData.topicId
                            }
                            className="flex-1 disabled:opacity-30 disabled:hover:bg-white/20 disabled:cursor-not-allowed cursor-pointer backdrop-blur-xl bg-white/20 hover:bg-white/30 rounded-xl px-6 py-3 border border-white/30 transition-all duration-300 flex items-center justify-center gap-2"
                        >
                            <Plus className="w-5 h-5 text-[rgb(var(--app-fg-rgb))]" strokeWidth={2.5} />
                            <span className="text-[rgb(var(--app-fg-rgb))] font-semibold">
                                Create
                            </span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
