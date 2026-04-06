import {Bookmark, Plus} from 'lucide-react'
import type {ITopic} from '../../types/topics.type'

interface Props {
    layout: 'grid' | 'list'
    topicLength: number
    onOpenCreateOrEditTopicModal: (type: 'Edit' | 'Create', topic?: ITopic) => void
}

const TopicNotFound = ({layout, topicLength, onOpenCreateOrEditTopicModal}: Props) => {
    return (
        <div
            className={`${
                layout === 'list'
                    ? 'flex flex-col items-center justify-center'
                    : 'col-span-1 md:col-span-2 lg:col-span-3'
            }  h-full text-center`}
        >
                <div className="backdrop-blur-xl bg-white/10 rounded-xl border border-white/20 p-8 w-full">
                <Bookmark className="w-16 h-16 text-[rgba(var(--app-fg-rgb),0.5)] mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-[rgb(var(--app-fg-rgb))] mb-2">
                    {topicLength === 0 ? 'No Topics Yet' : 'No Results Found'}
                </h3>
                <p className="text-[rgba(var(--app-fg-rgb),0.7)] mb-6">
                    {topicLength === 0
                        ? 'Create your first topic to start managing your study content'
                        : 'Try adjusting your search terms or filters'}
                </p>
                {topicLength === 0 && (
                    <button
                        onClick={() => onOpenCreateOrEditTopicModal('Create')}
                        className="backdrop-blur-xl bg-white/20 hover:bg-white/30 rounded-xl px-6 py-3 border border-white/30 transition-all duration-300 hover:scale-105 flex items-center gap-2 mx-auto"
                    >
                        <Plus className="w-5 h-5 text-[rgb(var(--app-fg-rgb))]" strokeWidth={2.5} />
                        <span className="text-[rgb(var(--app-fg-rgb))] font-semibold">
                            Create First Topic
                        </span>
                    </button>
                )}
            </div>
        </div>
    )
}

export default TopicNotFound
