import {
    CheckCircle,
    ChevronDown,
    Eye,
    EyeOff,
    Pause,
    Play,
    Settings,
    SkipBack,
    SkipForward,
    Zap
} from 'lucide-react'
import React, {useCallback, useEffect, useRef, useState, type JSX} from 'react'
import {useSearchParams} from 'react-router-dom'
import type {IParagraphDetail} from '../../types/paragraph.type'
import {Dropdown, DropdownItem, DropdownMenu} from '../common/Dropdown'

interface Props {
    paragraphDetail: IParagraphDetail
}

export const ListeningPracticeControll = ({paragraphDetail}: Props) => {
    const [searchParams, setSearchParams] = useSearchParams()
    const [sampleTexts, setSampleTexts] = useState<string[]>([])
    const [currentText, setCurrentText] = useState<string>('')
    const [userInput, setUserInput] = useState<string>('')
    const [isPlaying, setIsPlaying] = useState<boolean>(false)
    const [showResult, setShowResult] = useState<boolean>(false)
    const [showCurrentText, setShowCurrentText] = useState<boolean>(false)

    const [speechRate, setSpeechRate] = useState<number>(0.7)
    const [selectedVoice, setSelectedVoice] = useState<string>('')
    const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([])

    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

    // Hàm dừng phát âm
    const stopSpeech = (): void => {
        speechSynthesis.cancel()
        setIsPlaying(false)
    }

    const compareTexts = useCallback((): void => {
        setShowResult(true)
    }, [])

    // Hàm skip (tự động phát câu tiếp theo)
    const skip = useCallback((): void => {
        const sentenceNumber = Number(searchParams.get('index')) || 0
        if (sentenceNumber + 1 < sampleTexts.length) {
            const params = new URLSearchParams(searchParams)
            const sentenceNumber = Number(searchParams.get('index')) || 0
            const nextText = sampleTexts[sentenceNumber + 1]
            setCurrentText(nextText)
            setShowResult(false)
            setUserInput('')
            setShowCurrentText(false)
            setSearchParams({index: `${sentenceNumber + 1}`})
            params.set('index', `${sentenceNumber + 1}`)
            setSearchParams(params)
            // auto play next
            speakText(nextText)
        }
    }, [searchParams, sampleTexts, setSearchParams])

    // Hàm toggle hiển thị đoạn văn hiện tại
    const toggleShowCurrentText = (): void => {
        setShowCurrentText((prev) => !prev)
    }

    // Hàm quay về đoạn văn trước đó
    const goToPrevious = useCallback((): void => {
        const sentenceNumber = Number(searchParams.get('index')) || 0
        if (sentenceNumber > 0) {
            const params = new URLSearchParams(searchParams)
            setCurrentText(sampleTexts[sentenceNumber - 1])
            setShowResult(false)
            setUserInput('')
            setShowCurrentText(false)
            setSearchParams({index: `${sentenceNumber - 1}`})
            params.set('index', `${sentenceNumber - 1}`)
            setSearchParams(params)
        }
    }, [searchParams, sampleTexts, setSearchParams])

    // Hàm test giọng đọc
    const testVoice = (): void => {
        const testText: string = 'Hello, this is the voice you have selected at the current speed'
        if ('speechSynthesis' in window) {
            speechSynthesis.cancel()
            const testUtterance: SpeechSynthesisUtterance = new SpeechSynthesisUtterance(testText)
            testUtterance.rate = speechRate
            testUtterance.lang = 'vi-VN'

            if (selectedVoice) {
                const voices: SpeechSynthesisVoice[] = speechSynthesis.getVoices()
                const voice: SpeechSynthesisVoice | undefined = voices.find(
                    (v: SpeechSynthesisVoice) => v.name === selectedVoice
                )
                if (voice) testUtterance.voice = voice
            }

            speechSynthesis.speak(testUtterance)
        }
    }

    // Method to speak text
    const speakText = useCallback(
        (textOverride?: string): void => {
            const textToSpeak = typeof textOverride === 'string' ? textOverride : currentText
            if (textToSpeak === '') {
                return
            }
            if ('speechSynthesis' in window) {
                speechSynthesis.cancel()
                utteranceRef.current = new SpeechSynthesisUtterance(textToSpeak)
                utteranceRef.current.lang = 'vi-VN'
                utteranceRef.current.rate = speechRate
                utteranceRef.current.pitch = 1.0
                utteranceRef.current.volume = 1.0

                if (selectedVoice) {
                    const voices: SpeechSynthesisVoice[] = speechSynthesis.getVoices()
                    const voice: SpeechSynthesisVoice | undefined = voices.find(
                        (v: SpeechSynthesisVoice) => v.name === selectedVoice
                    )
                    if (voice) {
                        utteranceRef.current.voice = voice
                    }
                }
                utteranceRef.current.onstart = () => setIsPlaying(true)
                utteranceRef.current.onend = () => setIsPlaying(false)

                speechSynthesis.speak(utteranceRef.current)
            } else {
                alert('Browser does not support reading text!')
            }
        },
        [currentText, speechRate, selectedVoice]
    )

    // Hàm highlight từ khác biệt
    const highlightDifferences = (): JSX.Element[] => {
        const originalWords: string[] = currentText
            .toLowerCase()
            .replace(
                /[^\w\sàáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/g,
                ''
            )
            .split(/\s+/)

        const userWords: string[] = userInput
            .toLowerCase()
            .replace(
                /[^\w\sàáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/g,
                ''
            )
            .split(/\s+/)

        let foundMistake = false

        return originalWords.map((word: string, index: number) => {
            const userWord: string = userWords[index] || ''
            const isCorrect: boolean = userWord.toLocaleLowerCase() === word.toLocaleLowerCase()
            if (foundMistake) {
                return (
                    <span
                        key={index}
                        className="bg-yellow-500/20 text-yellow-200 px-2 py-1 rounded mr-1.5 border border-yellow-500/30"
                    >
                        {'*'.repeat(word.length)}
                    </span>
                )
            }
            if (isCorrect) {
                return (
                    <span
                        key={index}
                        className="bg-green-500/20 text-green-200 px-2 py-1 rounded mr-1.5 border border-green-500/30"
                    >
                        {word}
                    </span>
                )
            }
            foundMistake = true
            return (
                <span
                    key={index}
                    className="bg-red-500/20 text-red-200 px-2 py-1 rounded mr-1.5 border border-red-500/30"
                >
                    {word}
                </span>
            )
        })
    }

    // Handler functions với type safety
    const handleSpeechRateChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
        setSpeechRate(parseFloat(e.target.value))
    }

    const handleVoiceChange = (voice: SpeechSynthesisVoice): void => {
        setSelectedVoice(voice.name)
    }

    const handleUserInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>): void => {
        setShowResult(false)
        setUserInput(e.target.value)
    }

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent): void => {
            // Ctrl + Space: Play audio
            if (event.ctrlKey && event.code === 'Space') {
                event.preventDefault()
                if (!isPlaying) {
                    speakText()
                }
            }
            // Enter: Check results (only if not in textarea)
            if (event.ctrlKey && event.code === 'Enter') {
                event.preventDefault()
                if (userInput.trim()) {
                    compareTexts()
                }
            }
            //
            if (event.ctrlKey && event.code === 'ArrowRight') {
                event.preventDefault()
                skip()
            }
            //
            if (event.ctrlKey && event.code === 'ArrowLeft') {
                event.preventDefault()
                goToPrevious()
            }
            if (event.ctrlKey && event.code === 'KeyP') {
                event.preventDefault()
                setShowCurrentText((prev) => !prev)
            }
        }

        document.addEventListener('keydown', handleKeyDown)

        return () => {
            document.removeEventListener('keydown', handleKeyDown)
        }
    }, [isPlaying, userInput, skip, goToPrevious, compareTexts, setShowCurrentText, speakText])

    // Load available voices when component mounts
    useEffect(() => {
        const loadVoices = (): void => {
            const voices: SpeechSynthesisVoice[] = speechSynthesis.getVoices()
            const vietnameseVoices: SpeechSynthesisVoice[] = voices.filter(
                (voice: SpeechSynthesisVoice) =>
                    voice.lang.includes('vi') ||
                    voice.lang.includes('VI') ||
                    voice.name.toLowerCase().includes('vietnam') ||
                    voice.name.toLowerCase().includes('vietnamese')
            )

            // If no Vietnamese voices, include some common voices
            if (vietnameseVoices.length === 0) {
                const commonVoices: SpeechSynthesisVoice[] = voices.filter(
                    (voice: SpeechSynthesisVoice) =>
                        voice.lang.includes('en') || voice.lang.includes('zh') || voice.default
                )
                // .slice(0, 5)
                setAvailableVoices(commonVoices)
            } else {
                setAvailableVoices(vietnameseVoices)
            }

            // Set default voice
            if (vietnameseVoices.length > 0) {
                setSelectedVoice(vietnameseVoices[0].name)
            } else if (voices.length > 0) {
                const defaultVoice: SpeechSynthesisVoice | undefined =
                    voices.find((voice: SpeechSynthesisVoice) => voice.default) || voices[0]
                setSelectedVoice(defaultVoice.name)
            }
        }
        loadVoices()
        // Some browsers need this event listener
        if (speechSynthesis.onvoiceschanged !== undefined) {
            speechSynthesis.onvoiceschanged = loadVoices
        }
    }, [])

    useEffect(() => {
        const sentenceNumber = Math.max(Number(searchParams.get('index')) || 0, 0)
        setSampleTexts(paragraphDetail.sentences)
        if (paragraphDetail.sentences.length > 0) {
            setCurrentText(paragraphDetail.sentences[sentenceNumber])
        }
    }, [paragraphDetail])

    return (
        <div className="w-full h-full backdrop-blur-xl bg-white/10 rounded-xl border border-white/20 p-8 mb-6">
            {/* Audio Controls */}
            <div className="mb-8">
                <div className="mb-6 flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-[rgb(var(--app-fg-rgb))] flex items-center">
                        <Settings className="w-5 h-5 mr-2" />
                        Sound control & settings
                    </h3>
                    {/* <button
                        type="button"
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/20 text-white transition-colors duration-200 cursor-pointer"
                        aria-label="Toggle fullscreen"
                        title="Toggle fullscreen"
                    >
                        <Maximize className="w-5 h-5" />
                    </button> */}
                </div>

                {/* Voice and Speed Settings */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    {/* Speed Control */}
                    <div>
                        <label className="block text-[rgb(var(--app-fg-rgb))] text-sm font-medium mb-3">
                            Reading speed: {speechRate}x
                        </label>
                        <input
                            type="range"
                            min="0.3"
                            max="2.0"
                            step="0.1"
                            value={speechRate}
                            onChange={handleSpeechRateChange}
                            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-white"
                        />
                        <div className="flex justify-between text-xs text-[rgba(var(--app-fg-rgb),0.5)] mt-2">
                            <span>Slow (0.3x)</span>
                            <span>Normal (1.0x)</span>
                            <span>Fast (2.0x)</span>
                        </div>
                    </div>

                    {/* Voice Selection */}
                    <div className="">
                        <label className="block text-[rgb(var(--app-fg-rgb))] text-sm font-medium mb-3">
                            Choose voice
                        </label>
                        <Dropdown
                            className="w-full"
                            trigger={
                                <div className="w-full flex justify-between cursor-pointer px-4 py-3 rounded-lg bg-white/5 border border-white/20 text-[rgb(var(--app-fg-rgb))] focus:outline-none focus:border-white/40 transition-all duration-200">
                                    <span>{selectedVoice}</span>
                                    <ChevronDown
                                        className={`w-5 h-5 transition-transform duration-200`}
                                    />
                                </div>
                            }
                        >
                            <DropdownMenu className="max-h-[240px] overflow-y-auto custom-scroll">
                                {availableVoices.map(
                                    (voice: SpeechSynthesisVoice, index: number) => (
                                        <DropdownItem>
                                            <div
                                                key={index}
                                                onClick={() => handleVoiceChange(voice)}
                                            >
                                                {voice.name} ({voice.lang})
                                            </div>
                                        </DropdownItem>
                                    )
                                )}
                            </DropdownMenu>
                        </Dropdown>
                        <p className="text-xs text-[rgba(var(--app-fg-rgb),0.5)] mt-2">
                            {availableVoices.length} Available voices
                        </p>
                    </div>
                </div>

                {/* Control Buttons */}
                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={() => speakText()}
                        disabled={isPlaying}
                        className="flex-1 min-w-[140px] flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white/20 hover:bg-white/30 disabled:opacity-30 disabled:cursor-not-allowed border border-white/30 text-[rgb(var(--app-fg-rgb))] font-semibold transition-all duration-200 cursor-pointer"
                    >
                        <Play className="w-5 h-5" strokeWidth={2.5} />
                        {isPlaying ? 'Playing...' : 'Pronunciation'}
                    </button>

                    <button
                        onClick={stopSpeech}
                        disabled={!isPlaying}
                        className="flex-1 min-w-[140px] flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed border border-white/20 text-[rgb(var(--app-fg-rgb))] font-semibold transition-all duration-200 cursor-pointer"
                    >
                        <Pause className="w-5 h-5" strokeWidth={2.5} />
                        Pause
                    </button>

                    {/* Test Voice Button */}
                    <button
                        onClick={testVoice}
                        className="flex-1 min-w-[140px] flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/20 text-[rgb(var(--app-fg-rgb))] font-semibold transition-all duration-200 cursor-pointer"
                    >
                        <Zap className="w-5 h-5" strokeWidth={2.5} />
                        Test voice
                    </button>
                </div>
            </div>

            {/* Input Area */}
            <div className="mb-6">
                {/* Lesson Info */}
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-[rgb(var(--app-fg-rgb))]">
                        {paragraphDetail.title}
                    </h2>
                    <div className="bg-white/10 px-4 py-2 rounded-lg border border-white/20">
                        <span className="text-[rgba(var(--app-fg-rgb),0.8)] text-sm">
                            Sentence number {Number(searchParams.get('index')) + 1 || 1} /{' '}
                            {sampleTexts.length}
                        </span>
                    </div>
                </div>

                <label className="block text-[rgb(var(--app-fg-rgb))] text-sm font-medium mb-3">
                    Enter the paragraph you just heard
                </label>
                <textarea
                    value={userInput}
                    onChange={handleUserInputChange}
                    placeholder="Enter the paragraph you just heard"
                    rows={2}
                    className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/20 text-[rgb(var(--app-fg-rgb))] placeholder:text-[rgba(var(--app-fg-rgb),0.5)] focus:outline-none focus:border-white/40 transition-all duration-200 resize-none"
                />
                <div className="flex justify-end items-center mt-3">
                    <div className="flex gap-3">
                        <button
                            onClick={goToPrevious}
                            disabled={Number(searchParams.get('index')) <= 0}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed border border-white/20 text-[rgb(var(--app-fg-rgb))] font-semibold transition-all duration-200 cursor-pointer"
                        >
                            <SkipBack className="w-4 h-4" strokeWidth={2.5} />
                            Back
                        </button>
                        <button
                            onClick={compareTexts}
                            disabled={!userInput.trim()}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/20 hover:bg-white/30 disabled:opacity-30 disabled:cursor-not-allowed border border-white/30 text-[rgb(var(--app-fg-rgb))] font-semibold transition-all duration-200 cursor-pointer"
                        >
                            <CheckCircle className="w-4 h-4" strokeWidth={2.5} />
                            Check
                        </button>
                        <button
                            onClick={toggleShowCurrentText}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/20 text-[rgb(var(--app-fg-rgb))] font-semibold transition-all duration-200 cursor-pointer"
                        >
                            {showCurrentText ? (
                                <>
                                    <EyeOff className="w-4 h-4" strokeWidth={2.5} />
                                    Hidden text
                                </>
                            ) : (
                                <>
                                    <Eye className="w-4 h-4" strokeWidth={2.5} />
                                    Show text
                                </>
                            )}
                        </button>
                        <button
                            onClick={skip}
                            disabled={Number(searchParams.get('index')) >= sampleTexts.length - 1}
                            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed border border-white/20 text-[rgb(var(--app-fg-rgb))] font-semibold transition-all duration-200 cursor-pointer"
                        >
                            <SkipForward className="w-4 h-4" strokeWidth={2.5} />
                            Next
                        </button>
                    </div>
                </div>

                {/* Current Text Display */}
                {showCurrentText && (
                    <div className="mt-6 animate-fadeIn">
                        <h3 className="text-sm font-medium text-[rgb(var(--app-fg-rgb))] mb-3">
                            Current paragraph
                        </h3>
                        <div className="p-4 bg-white/5 border border-white/20 rounded-lg">
                            <p className="text-[rgba(var(--app-fg-rgb),0.9)] leading-relaxed">
                                {currentText}
                            </p>
                        </div>
                    </div>
                )}

                {/* Results */}
                {showResult && (
                    <div className="mt-6 animate-fadeIn">
                        <h3 className="text-sm font-medium text-[rgb(var(--app-fg-rgb))] mb-3">
                            Result
                        </h3>

                        {/* Original Text with Highlighting */}
                        <div>
                            <h4 className="text-[rgba(var(--app-fg-rgb),0.8)] text-sm font-medium mb-3">
                                Original paragraph (marked words):
                            </h4>
                            <div className="backdrop-blur-xl bg-black/20 rounded-lg border border-white/10 p-6">
                                <div className="leading-relaxed flex flex-wrap gap-y-2 text-base">
                                    {highlightDifferences()}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
