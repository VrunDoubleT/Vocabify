export function speak(text: string, rate: number = 0.9, voice: SpeechSynthesisVoice | null = null) {
    if (!window.speechSynthesis) return

    window.speechSynthesis.cancel()

    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'en-US'
    u.rate = rate
    u.pitch = 1

    if (voice) {
        u.voice = voice
    } else {
        const voices = window.speechSynthesis.getVoices()
        const preferred =
            voices.find((v) => v.lang.startsWith('en') && v.localService) ||
            voices.find((v) => v.lang.startsWith('en')) ||
            null

        if (preferred) u.voice = preferred
    }

    window.speechSynthesis.speak(u)
}

export function shuffle<T>(arr: T[]): T[] {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
}
