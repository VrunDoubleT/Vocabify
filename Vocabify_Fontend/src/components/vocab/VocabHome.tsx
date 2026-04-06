import {useState, useCallback} from 'react'
import * as XLSX from 'xlsx'
import {VocabHomeScreen} from './VocabHomeScreen'
import type {AnswerResult, QuizConfig, ResultItem, Screen, Word} from '../../types/vocab.type'
import QuizScreen from './VocabQuizScreen'
import VocabResultScreen from './VocabResultScreen'

declare global {
    interface Window {
        electronAPI?: {
            openFileDialog: () => Promise<{
                data: string
                fileName: string
            } | null>
        }
    }
}

export default function VocabHome() {
    const [screen, setScreen] = useState<Screen>('home' as Screen)
    const [words, setWords] = useState<Word[]>([])
    const [fileName, setFileName] = useState<string>('')
    const [quizResults, setQuizResults] = useState<ResultItem[]>([])
    const [quizConfig, setQuizConfig] = useState<QuizConfig>({
        mode: 'type',
        count: 10,
        shuffle: true
    })

    /* ================= PARSE EXCEL ================= */
    const parseExcel = useCallback((base64Data: string, name: string) => {
        try {
            const binaryStr = atob(base64Data)
            const bytes = new Uint8Array(binaryStr.length)

            for (let i = 0; i < binaryStr.length; i++) {
                bytes[i] = binaryStr.charCodeAt(i)
            }

            const wb = XLSX.read(bytes, {type: 'array'})
            const ws = wb.Sheets[wb.SheetNames[0]]
            const rows: any[][] = XLSX.utils.sheet_to_json(ws, {header: 1})

            const parsed: Word[] = []

            // Detect header
            let startRow = 0
            const firstRow = rows[0] || []

            const hasHeader = firstRow.some(
                (cell) =>
                    typeof cell === 'string' &&
                    ['word', 'meaning', 'từ', 'nghĩa', 'english', 'vietnamese'].includes(
                        cell.toLowerCase().trim()
                    )
            )

            if (hasHeader) startRow = 1

            for (let i = startRow; i < rows.length; i++) {
                const row = rows[i]
                if (!row || row.length < 2) continue

                const word = String(row[0] || '').trim()
                const meaning = String(row[1] || '').trim()

                if (word && meaning) {
                    parsed.push({word, meaning, id: i})
                }
            }

            if (parsed.length === 0) {
                alert(
                    'No valid data found. Please ensure the file has 2 columns: Word and Meaning.'
                )
                return
            }

            setWords(parsed)
            setFileName(name)
            setScreen('home')
        } catch (e: any) {
            alert('Error reading file: ' + e.message)
        }
    }, [])

    /* ================= OPEN FILE ================= */
    const handleOpenFile = useCallback(async () => {
        if (window.electronAPI) {
            const result = await window.electronAPI.openFileDialog()
            if (result) parseExcel(result.data, result.fileName)
        } else {
            const input = document.createElement('input')
            input.type = 'file'
            input.accept = '.xlsx,.xls,.csv'

            input.onchange = (e: Event) => {
                const target = e.target as HTMLInputElement
                const file = target.files?.[0]
                if (!file) return

                const reader = new FileReader()

                reader.onload = (ev: ProgressEvent<FileReader>) => {
                    const buffer = ev.target?.result
                    if (!buffer) return

                    const base64 = btoa(
                        String.fromCharCode(...new Uint8Array(buffer as ArrayBuffer))
                    )

                    parseExcel(base64, file.name)
                }

                reader.readAsArrayBuffer(file)
            }

            input.click()
        }
    }, [parseExcel])

    /* ================= QUIZ FLOW ================= */
    const handleStartQuiz = useCallback((config: QuizConfig) => {
        setQuizConfig(config)
        setQuizResults([])
        setScreen('quiz')
    }, [])

    const handleQuizFinish = useCallback((results: AnswerResult[]) => {
        const mapped: ResultItem[] = results
            .filter((r): r is AnswerResult & {word: Word} => !!r.word)
            .map((r) => ({
                correct: r.correct,
                skipped: r.skipped,
                answer: r.answer,
                word: r.word
            }))

        setQuizResults(mapped)
        setScreen('result')
    }, [])

    /* ================= RENDER ================= */

    return (
        <div>
            {screen === 'home' && (
                <VocabHomeScreen
                    words={words}
                    fileName={fileName}
                    onOpenFile={handleOpenFile}
                    onStartQuiz={handleStartQuiz}
                />
            )}

            {screen === 'quiz' && (
                <QuizScreen
                    words={words}
                    config={quizConfig}
                    onFinish={handleQuizFinish}
                    onBack={() => setScreen('home')}
                />
            )}

            {screen === 'result' && (
                <VocabResultScreen
                    results={quizResults}
                    onRestart={() => {}}
                    onRetry={() => setScreen('quiz')}
                />
            )}
        </div>
    )
}
