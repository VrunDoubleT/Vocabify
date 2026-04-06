import {useState, useEffect, type JSX} from 'react'
import {Volume2, Zap} from 'lucide-react'
import {useSearchParams} from 'react-router-dom'
import paragraphApi from '../../api/paragraphApi'
import type {IGetParagraphDetailResponse} from '../../types/response.type'
import type {IParagraphDetail} from '../../types/paragraph.type'
import {ListeningPracticeControll} from './ListeningPracticeControll'

export default function ListeningPractice(): JSX.Element {
    const [searchParams] = useSearchParams()
    const [paragraphDetail, setParagraphDetail] = useState<IParagraphDetail | null>(null)
    // Load available voices when component mounts
    useEffect(() => {
        const fetchData = async () => {
            const response: IGetParagraphDetailResponse = await paragraphApi.findDetail(
                Number(searchParams.get('pid'))
            )
            if (response.success) {
                setParagraphDetail(response.data.paragraph)
            }
        }
        fetchData()
    }, [])

    return (
        <div className="flex items-center justify-center">
            <div className="w-full max-w-5xl">
                {/* Header */}
                <div className="text-center mb-8 py-8 backdrop-blur-xl bg-white/10 rounded-xl border border-white/20">
                    <div className="flex items-center justify-center mb-4">
                        <div className="bg-white/10 backdrop-blur-xl p-3 rounded-xl border border-white/20">
                            <Volume2 className="w-8 h-8 text-[rgb(var(--app-fg-rgb))]" />
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold text-[rgb(var(--app-fg-rgb))] mb-2">
                        English Listening Practice
                    </h1>
                    <p className="text-[rgba(var(--app-fg-rgb),0.6)]">
                        Listen carefully and write down what you hear
                    </p>
                </div>

                <div>
                    {paragraphDetail !== null ? (
                        <ListeningPracticeControll paragraphDetail={paragraphDetail} />
                    ) : (
                        <div></div>
                    )}
                </div>

                {/* Tips */}
                <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-lg p-6">
                    <h3 className="font-semibold text-[rgb(var(--app-fg-rgb))] mb-4 flex items-center gap-2">
                        <Zap className="w-5 h-5" />
                        Useful Shortcuts:
                    </h3>
                    <div className="space-y-2 text-[rgba(var(--app-fg-rgb),0.7)] text-sm">
                        <p>
                            • <span className="text-[rgba(var(--app-fg-rgb),0.9)] font-medium">Ctrl + Space:</span>{' '}
                            Play
                            the current sentence
                        </p>
                        <p>
                            • <span className="text-[rgba(var(--app-fg-rgb),0.9)] font-medium">Ctrl + →:</span>{' '}
                            Go to the
                            next sentence
                        </p>
                        <p>
                            • <span className="text-[rgba(var(--app-fg-rgb),0.9)] font-medium">Ctrl + ←:</span>{' '}
                            Go to the
                            previous sentence
                        </p>
                        <p>
                            • <span className="text-[rgba(var(--app-fg-rgb),0.9)] font-medium">Ctrl + Enter:</span>{' '}
                            Check
                            your answer
                        </p>
                        <p>
                            • <span className="text-[rgba(var(--app-fg-rgb),0.9)] font-medium">Ctrl + P:</span>{' '}
                            View the
                            full sentence content
                        </p>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fadeIn {
                    animation: fadeIn 0.3s ease-out;
                }
            `}</style>
        </div>
    )
}
