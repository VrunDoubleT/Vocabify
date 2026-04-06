export type Screen = 'home' | 'quiz' | 'result'
export type Mode = 'type' | 'listen' | 'dictation' | 'flash'

export interface Word {
    word: string
    meaning: string
    id: number
}

export interface QuizConfig {
    mode: Mode
    count: number
    shuffle: boolean
}

export interface QuizResult {
    word: string
    meaning: string
    userAnswer: string
    isCorrect: boolean
}

export interface AnswerResult {
    correct: boolean
    answer: string
    skipped: boolean
    word?: Word
}

export interface ResultItem {
    correct: boolean
    skipped: boolean
    answer: string
    word: Word
}
