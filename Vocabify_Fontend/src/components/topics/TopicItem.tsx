import Tippy from '@tippyjs/react'
import type {ITopic} from '../../types/topics.type'
import {Bookmark, Edit2, Trash2} from 'lucide-react'

interface Props {
    topic: ITopic
    onOpenCreateOrEditTopicModal: (type: 'Edit' | 'Create', topic?: ITopic) => void
    onDeleteTopic: (id: number) => void
}

const TopicItem = ({topic, onOpenCreateOrEditTopicModal, onDeleteTopic}: Props) => {
    return (
        <div className="group h-fit flex backdrop-blur-xl bg-white/10 hover:bg-white/15 rounded-xl border border-white/20 transition-all duration-300 hover:scale-100">
            <div className="w-2 rounded-l-xl" style={{backgroundColor: topic.color}}></div>

            <div className="flex-1 p-5">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Bookmark
                            className="w-7 h-7 flex-shrink-0"
                            style={{color: topic.color}}
                            fill={topic.color}
                        />

                        <div className="flex flex-col">
                            <h3 className="text-lg font-semibold text-[rgb(var(--app-fg-rgb))] leading-snug">
                                {topic.title}
                            </h3>
                            <p className="text-sm text-[rgba(var(--app-fg-rgb),0.7)]">
                                {topic.paragraph_count} paragraphs
                            </p>
                        </div>
                    </div>
                    {/* Right: Action Button */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => onOpenCreateOrEditTopicModal('Edit', topic)}
                            className="backdrop-blur-lg cursor-pointer bg-white/10 hover:bg-white/20 rounded-lg p-2 border border-white/20 transition-all duration-200"
                        >
                            <Edit2 className="w-4 h-4 text-[rgb(var(--app-fg-rgb))]" />
                        </button>
                        <Tippy
                            content={
                                topic.paragraph_count > 0
                                    ? 'Cannot delete, topic has paragraphs'
                                    : 'Can delete'
                            }
                        >
                            <span className="inline-block">
                                <button
                                    onClick={() => onDeleteTopic(topic.id)}
                                    disabled={topic.paragraph_count > 0}
                                    className={`backdrop-blur-lg rounded-lg p-2 border transition-all duration-200
                                                            ${
                                                                topic.paragraph_count > 0
                                                                    ? 'bg-white/5 border-white/10 cursor-not-allowed opacity-50'
                                                                    : 'bg-white/10 hover:bg-red-500/20 border-white/20 hover:border-red-500/50 cursor-pointer'
                                                            }`}
                                >
                                    <Trash2
                                        className={`w-4 h-4 ${
                                            topic.paragraph_count > 0
                                                ? 'text-[rgba(var(--app-fg-rgb),0.5)]'
                                                : 'text-[rgb(var(--app-fg-rgb))]'
                                        }`}
                                    />
                                </button>
                            </span>
                        </Tippy>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default TopicItem
