import {useCallback, useEffect, useMemo, useState} from 'react'
import {Plus, Search, Grid3X3, List, ArrowUpDown, ChevronDown} from 'lucide-react'
import {Toaster} from 'react-hot-toast'
import {useModal} from '../../contexts/ModalContext'
import topicApi from '../../api/topicApi'
import type {ITopic} from '../../types/topics.type'
import type {ICommonResponse, IGetAllTopicResponse} from '../../types/response.type'
import 'tippy.js/dist/tippy.css'
import {useUrlStateValidated} from '../../hooks/useUrlStateValidated'
import CreateOrEditTopicTopic from './CreateOrEditTopicTopic'
import {Dropdown, DropdownItem, DropdownMenu} from '../common/Dropdown'
import TopicItem from './TopicItem'
import TopicNotFound from './TopicNotFound'
import {useConfirm} from '../../contexts/ConfirmContext'
import {useNotification} from '../../contexts/NotificationContext'

type TopicQuery = {
    sortBy: 'createdAt' | 'title' | 'paragraph_count'
    sortOrder: 'asc' | 'desc'
    page: number
    layout: 'list' | 'grid'
    search: string
}

const queryConfig = {
    sortBy: {
        default: 'createdAt' as const,
        validator: (v: string | null) =>
            v === 'createdAt' || v === 'title' || v === 'paragraph_count' ? v : 'createdAt'
    },
    sortOrder: {
        default: 'asc' as const,
        validator: (v: string | null) => (v === 'asc' || v === 'desc' ? v : 'asc')
    },
    page: {
        default: 1,
        validator: (v: string | null) => {
            const n = parseInt(v || '')
            return n > 0 ? n : 1
        }
    },
    layout: {
        default: 'list' as const,
        validator: (v: string | null) => (v === 'list' || v === 'grid' ? v : 'list')
    },
    search: {
        default: '' as const,
        validator: (v: string | null) => (v?.trim().length ? v : '')
    }
}

export default function TopicManager() {
    const {openModal} = useModal()
    const {confirm} = useConfirm()
    const {showNotification} = useNotification()
    const [topics, setTopics] = useState<ITopic[]>([])
    const [isToggle, setIsToggle] = useState(false)
    const [query, setQuery] = useUrlStateValidated<TopicQuery>(queryConfig)
    const [searchTerm, setSearchTerm] = useState(query.search)
    const [sortBy, setSortBy] = useState<'createdAt' | 'title' | 'paragraph_count'>(query.sortBy)
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>(query.sortOrder)
    const [layout, setLayout] = useState<'list' | 'grid'>(query.layout)
    const labelSort = useMemo(
        () => ({
            createdAt: 'CreatedAt',
            title: 'Title',
            paragraph_count: 'Paragraphs'
        }),
        []
    )

    const reloadProducts = useCallback(() => {
        setIsToggle((prev) => !prev)
    }, [])

    // Sync state changes with URL
    useEffect(() => {
        setQuery({search: searchTerm})
    }, [searchTerm])

    useEffect(() => {
        setQuery({sortBy})
    }, [sortBy])

    useEffect(() => {
        setQuery({sortOrder})
    }, [sortOrder])

    useEffect(() => {
        setQuery({layout})
    }, [layout])

    const handleOpenCreateOrEditTopicModal: (
        type: 'Create' | 'Edit',
        topic?: ITopic | null
    ) => void = useCallback(
        (type, topic = null): void => {
            openModal(
                <CreateOrEditTopicTopic
                    type={type}
                    topicEdit={topic ?? undefined}
                    onSuccess={reloadProducts}
                />,
                {closeOnOutsideClick: false}
            )
        },
        [openModal, reloadProducts]
    )

    const handleDeleteTopic = useCallback(async (id: number) => {
        confirm('Are you sure you want to delete this topic?', async () => {
            const response: ICommonResponse = await topicApi.delete(id)
            showNotification(response.success ? 'success' : 'error', response.message)
            if (response.success) {
                setIsToggle((prev) => !prev)
            }
        })
    }, [])

    useEffect(() => {
        const fetchData = async () => {
            try {
                const query = {
                    sortBy,
                    order: sortOrder,
                    search: searchTerm
                }
                const res: IGetAllTopicResponse = await topicApi.getAll(query)
                console.log(res)
                if (res.success) {
                    setTopics(res.topics)
                }
            } catch (error) {
                console.error(error)
            }
        }
        fetchData()
    }, [isToggle, searchTerm, sortBy, sortOrder])

    return (
        <div className="flex items-center justify-center w-full">
            <Toaster position="top-right" reverseOrder={false} />

            {/* Main container */}
            <div className="w-full flex flex-col">
                {/* Header with Create button */}
                <div className="backdrop-blur-xl bg-white/10 rounded-xl border border-white/20 p-4 mb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-[rgb(var(--app-fg-rgb))] mb-1 drop-shadow-lg">
                                Topic Management
                            </h1>
                            <p className="text-[rgba(var(--app-fg-rgb),0.7)] text-sm drop-shadow">
                                Create & Manage Study Topics
                            </p>
                        </div>
                        <button
                            onClick={() => handleOpenCreateOrEditTopicModal('Create')}
                            className="backdrop-blur-xl cursor-pointer bg-white/20 hover:bg-white/30 rounded-lg h-10 px-4 border border-white/30 transition-all duration-300 hover:scale-105 flex items-center gap-2"
                        >
                            <Plus className="w-4 h-4 text-[rgb(var(--app-fg-rgb))]" strokeWidth={2.5} />
                            <span className="text-[rgb(var(--app-fg-rgb))] font-semibold text-sm">
                                Create Topic
                            </span>
                        </button>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="backdrop-blur-xl w-full bg-white/10 rounded-xl border border-white/20 p-4 mb-6">
                    <div className="flex flex-col md:flex-row w-full items-center gap-4">
                        {/* Search */}
                        <div className="flex-1 w-full">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-[rgba(var(--app-fg-rgb),0.5)]" />
                                <input
                                    type="text"
                                    placeholder="Search topics..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full h-10 pl-10 pr-4 py-2 rounded-lg backdrop-blur-lg bg-white/5 border border-white/20 text-[rgb(var(--app-fg-rgb))] placeholder:text-[rgba(var(--app-fg-rgb),0.5)] focus:border-white/40 focus:ring-2 focus:ring-white/20 outline-none transition-all duration-200"
                                />
                            </div>
                        </div>

                        <div className="flex gap-6 w-full md:w-auto">
                            {/* Sort */}
                            <div className="flex flex-1 items-center gap-2">
                                <ArrowUpDown className="w-4 h-4 text-[rgba(var(--app-fg-rgb),0.7)]" />
                                <Dropdown
                                    className="w-full"
                                    trigger={
                                        <button className="backdrop-blur-lg w-full flex justify-between items-center min-w-[180px] h-10 bg-white/10 hover:bg-white/20 rounded-lg px-4 border border-white/20 text-[rgb(var(--app-fg-rgb))] text-sm gap-2">
                                            {labelSort[sortBy]}
                                            <ChevronDown className="w-4 h-4" />
                                        </button>
                                    }
                                >
                                    <DropdownMenu>
                                        <DropdownItem onClick={() => setSortBy('createdAt')}>
                                            {labelSort.createdAt}
                                        </DropdownItem>
                                        <DropdownItem onClick={() => setSortBy('title')}>
                                            {labelSort.title}
                                        </DropdownItem>
                                        <DropdownItem onClick={() => setSortBy('paragraph_count')}>
                                            {labelSort.paragraph_count}
                                        </DropdownItem>
                                    </DropdownMenu>
                                </Dropdown>
                                <button
                                    onClick={() =>
                                        setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
                                    }
                                    className="w-10 h-10 px-4 flex items-center justify-center rounded-lg backdrop-blur-lg bg-white/5 border border-white/20 text-[rgb(var(--app-fg-rgb))] hover:bg-white/10 transition-all duration-200"
                                >
                                    {sortOrder === 'asc' ? '↑' : '↓'}
                                </button>
                            </div>

                            {/* Layout Toggle */}
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setLayout('list')}
                                    className={`w-10 h-10 flex items-center justify-center rounded-lg backdrop-blur-lg border transition-all duration-200 ${
                                        layout === 'list'
                                            ? 'bg-white/20 border-white/40 text-[rgb(var(--app-fg-rgb))]'
                                            : 'bg-white/5 border-white/20 text-[rgba(var(--app-fg-rgb),0.7)] hover:bg-white/10'
                                    }`}
                                >
                                    <List className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => setLayout('grid')}
                                    className={`w-10 h-10 flex items-center justify-center rounded-lg backdrop-blur-lg border transition-all duration-200 ${
                                        layout === 'grid'
                                            ? 'bg-white/20 border-white/40 text-[rgb(var(--app-fg-rgb))]'
                                            : 'bg-white/5 border-white/20 text-[rgba(var(--app-fg-rgb),0.7)] hover:bg-white/10'
                                    }`}
                                >
                                    <Grid3X3 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Topics Grid */}
                <div
                    className={`${
                        layout === 'grid'
                            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
                            : 'flex flex-col gap-4'
                    }`}
                >
                    {topics.length > 0 ? (
                        topics.map((topic) => (
                            <TopicItem
                                key={topic.id}
                                topic={topic}
                                onOpenCreateOrEditTopicModal={handleOpenCreateOrEditTopicModal}
                                onDeleteTopic={handleDeleteTopic}
                            />
                        ))
                    ) : (
                        <TopicNotFound
                            layout={layout}
                            topicLength={topics.length}
                            onOpenCreateOrEditTopicModal={handleOpenCreateOrEditTopicModal}
                        />
                    )}
                </div>
            </div>
        </div>
    )
}
