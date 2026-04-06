import {useEffect, useState} from 'react'
import {CheckCircle, AlertCircle} from 'lucide-react'
import paragraphApi from '../../api/paragraphApi'

interface ISentence {
    id: number
    paragraphId: number
    orderNum: number
    content: string
    reviewFlag: number
}

interface IParagraph {
    id: number
    topicId: number
    title: string
    difficulty: number
    completed: number
    topicTitle: string
    topicColor: string
    totalSentences: number
    reviewCount: number
    sentences: ISentence[]
}

interface Props {
    id: number
}

export default function ParagraphViewer({id}: Props) {
    const [paragraph, setParagraph] = useState<IParagraph | null>()

    useEffect(() => {
        const fetchData = async () => {
            const res = await paragraphApi.findOne(id)
            if (res.success) {
                setParagraph(res.data)
            }
        }
        fetchData()
    }, [id])

    return (
        <div className="w-full max-h-[90vh] flex flex-col">
            {paragraph && (
                <div className="backdrop-blur-xl flex flex-col gap-2 bg-white/10 rounded-xl border border-white/20 p-8 flex-1 min-h-0 shadow-2xl">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                        <h1 className="text-3xl font-bold tracking-tight text-[rgb(var(--app-fg-rgb))]">
                            {paragraph.title}
                        </h1>
                        <span
                            className="px-5 py-2 text-sm font-semibold rounded-full text-[rgb(var(--app-fg-rgb))]"
                            style={{
                                backgroundColor: paragraph.topicColor,
                                boxShadow: `0 0 20px ${paragraph.topicColor}60, inset 0 1px 0 rgba(255,255,255,0.2)`
                            }}
                        >
                            {paragraph.topicTitle}
                        </span>
                    </div>

                    <div className="flex items-center gap-6 mb-8 text-sm">
                        <span className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/15 border border-emerald-500/25 rounded-lg text-emerald-300 font-medium">
                            <CheckCircle size={16} className="text-emerald-400" />
                            Difficulty: {paragraph.difficulty}
                        </span>
                        <span className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/15 border border-blue-500/25 rounded-lg text-blue-300 font-medium">
                            Total: {paragraph.totalSentences}
                        </span>
                        <span className="flex items-center gap-2 px-3 py-1.5 bg-amber-500/15 border border-amber-500/25 rounded-lg text-amber-300 font-medium">
                            Review: {paragraph.reviewCount}
                        </span>
                    </div>

                    {/* Sentences list */}
                    <div className="space-y-3 flex-1 overflow-y-auto custom-scroll">
                        {paragraph.sentences.map((s) => (
                            <div
                                key={s.id}
                                className={`group relative transition-all duration-300 flex items-start gap-4 p-5 rounded-xl border ${
                                    s.reviewFlag
                                        ? 'bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-400/40 hover:from-amber-500/15 hover:to-orange-500/15 hover:border-amber-400/60 shadow-lg shadow-amber-500/10'
                                        : 'bg-gradient-to-br from-white/8 to-white/4 border-white/15 hover:from-white/12 hover:to-white/8 hover:border-white/25 shadow-lg shadow-black/5'
                                }`}
                            >
                                <div className="flex-1 max-w-[560px] w-full text-wrap text-left">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xs font-medium text-slate-400">
                                            Sentence #{s.orderNum}
                                        </span>
                                        {/* {s.reviewFlag && (
                                            <span className="text-xs font-semibold text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-400/30">
                                                Needs Review
                                            </span>
                                        )} */}
                                    </div>
                                    <p className="text-lg leading-relaxed text-[rgb(var(--app-fg-rgb))] font-medium">
                                        {s.content}
                                    </p>
                                </div>
                                <button
                                    onClick={() => {}}
                                    className={`flex-shrink-0 p-2.5 rounded-xl transition-all duration-200 ${
                                        s.reviewFlag
                                            ? 'bg-amber-500/25 hover:bg-amber-500/35 border border-amber-400/40 hover:border-amber-400/60 hover:scale-110'
                                            : 'bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/40 hover:border-emerald-400/60 hover:scale-110'
                                    }`}
                                    title={s.reviewFlag ? 'Mark as reviewed' : 'Needs review'}
                                >
                                    {s.reviewFlag ? (
                                        <AlertCircle className="text-amber-300" size={20} />
                                    ) : (
                                        <CheckCircle className="text-emerald-300" size={20} />
                                    )}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
