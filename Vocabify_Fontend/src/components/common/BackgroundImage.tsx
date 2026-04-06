import {useEffect, useMemo, useRef, useState} from 'react'

type BackgroundMode = 'image' | 'color'

type PastelTheme = {
    id: string
    name: string
    bg: string
    fg: string
}

type BackgroundSettings = {
    mode: BackgroundMode
    imageUrl: string
    themeId: string
    // 0..100
    washout: number
}

const STORAGE_KEY = 'vocabify.background.settings'

const DEFAULT_SETTINGS: BackgroundSettings = {
    mode: 'image',
    imageUrl: "https://wallpapers.com/images/hd/dark-nature-rj2zws3ww99n2jzb.jpg",
    themeId: 'pastel-mint',
    washout: 35
}

const PASTEL_THEMES: PastelTheme[] = [
    {id: 'pastel-mint', name: 'Mint', bg: '#CFF6EA', fg: '#0F2E2A'},
    {id: 'pastel-lavender', name: 'Lavender', bg: '#E6D7FF', fg: '#241A3A'},
    {id: 'pastel-peach', name: 'Peach', bg: '#FFD7C2', fg: '#3A1F14'},
    {id: 'pastel-sky', name: 'Sky', bg: '#CFE9FF', fg: '#10263A'},
    {id: 'pastel-lemon', name: 'Lemon', bg: '#FFF4B8', fg: '#2E2A10'},
    {id: 'pastel-rose', name: 'Rose', bg: '#FFD3E1', fg: '#3A1422'}
]

function clamp01(v: number) {
    if (Number.isNaN(v)) return 0
    return Math.min(1, Math.max(0, v))
}

function hexToRgbTuple(hex: string): string | null {
    // Supports #RRGGBB and #RGB
    const normalized = hex.trim().toLowerCase()
    const fullHex =
        normalized.length === 4
            ? '#' +
              normalized
                  .slice(1)
                  .split('')
                  .map((c) => c + c)
                  .join('')
            : normalized

    const match = /^#([0-9a-f]{6})$/.exec(fullHex)
    if (!match) return null

    const intVal = parseInt(match[1], 16)
    const r = (intVal >> 16) & 255
    const g = (intVal >> 8) & 255
    const b = intVal & 255
    return `${r},${g},${b}`
}

function safeParseSettings(raw: string | null): BackgroundSettings | null {
    if (!raw) return null
    try {
        const parsed = JSON.parse(raw) as Partial<BackgroundSettings>
        const mode: BackgroundMode = parsed.mode === 'color' ? 'color' : 'image'
        const imageUrl = typeof parsed.imageUrl === 'string' ? parsed.imageUrl : DEFAULT_SETTINGS.imageUrl
        const themeId = typeof parsed.themeId === 'string' ? parsed.themeId : DEFAULT_SETTINGS.themeId
        const washout =
            typeof parsed.washout === 'number' && Number.isFinite(parsed.washout)
                ? Math.min(100, Math.max(0, parsed.washout))
                : DEFAULT_SETTINGS.washout

        return {mode, imageUrl, themeId, washout}
    } catch {
        return null
    }
}

const BackgroundImage = () => {
    const fileInputRef = useRef<HTMLInputElement | null>(null)
    const [isOpen, setIsOpen] = useState(false)
    const [settings, setSettings] = useState<BackgroundSettings>(() => {
        const loaded = safeParseSettings(localStorage.getItem(STORAGE_KEY))
        return loaded ?? DEFAULT_SETTINGS
    })

    const activeTheme = useMemo(() => {
        return PASTEL_THEMES.find((t) => t.id === settings.themeId) ?? PASTEL_THEMES[0]
    }, [settings.themeId])

    const washoutAlpha = useMemo(() => clamp01(settings.washout / 100), [settings.washout])

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    }, [settings])

    useEffect(() => {
        const fg = settings.mode === 'color' ? activeTheme.fg : '#FFFFFF'
        document.documentElement.style.setProperty('--app-fg', fg)
        const rgb = hexToRgbTuple(fg)
        document.documentElement.style.setProperty('--app-fg-rgb', rgb ?? '255,255,255')
    }, [settings.mode, activeTheme.fg])

    const baseStyle =
        settings.mode === 'image'
            ? {
                  backgroundImage: `url('${settings.imageUrl}')`
              }
            : {
                  backgroundImage: 'none',
                  backgroundColor: activeTheme.bg
              }

    const overlayClass =
        settings.mode === 'image'
            ? 'absolute inset-0 bg-black'
            : 'absolute inset-0 bg-white'

    return (
        <>
            <div className="fixed inset-0 bg-cover bg-center -z-10" style={baseStyle}>
                <div className={overlayClass} style={{opacity: washoutAlpha}} />
            </div>

            <div className="fixed top-4 right-4 z-20">
                <button
                    type="button"
                    onClick={() => setIsOpen((v) => !v)}
                    className="rounded-xl bg-black/40 text-white backdrop-blur px-3 py-2 border border-white/10 hover:bg-black/50"
                >
                    Tùy chỉnh nền
                </button>

                {isOpen && (
                    <div className="mt-2 w-[340px] rounded-2xl bg-black/40 text-white backdrop-blur border border-white/10 p-3 shadow-xl">
                        <div className="flex items-center justify-between gap-2">
                            <div className="font-medium">Nền</div>
                            <button
                                type="button"
                                onClick={() => setSettings(DEFAULT_SETTINGS)}
                                className="text-xs px-2 py-1 rounded-lg bg-white/10 hover:bg-white/15"
                            >
                                Reset
                            </button>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => setSettings((s) => ({...s, mode: 'image'}))}
                                className={[
                                    'rounded-xl px-3 py-2 border text-sm',
                                    settings.mode === 'image'
                                        ? 'bg-white/15 border-white/25'
                                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                                ].join(' ')}
                            >
                                Ảnh
                            </button>
                            <button
                                type="button"
                                onClick={() => setSettings((s) => ({...s, mode: 'color'}))}
                                className={[
                                    'rounded-xl px-3 py-2 border text-sm',
                                    settings.mode === 'color'
                                        ? 'bg-white/15 border-white/25'
                                        : 'bg-white/5 border-white/10 hover:bg-white/10'
                                ].join(' ')}
                            >
                                Màu pastel
                            </button>
                        </div>

                        {settings.mode === 'image' ? (
                            <div className="mt-3 space-y-2">
                                <div className="text-xs text-white/80">Chọn ảnh từ máy hoặc dán URL.</div>

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="flex-1 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 px-3 py-2 text-sm"
                                    >
                                        Upload ảnh
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSettings((s) => ({
                                                ...s,
                                                imageUrl: DEFAULT_SETTINGS.imageUrl
                                            }))
                                        }
                                        className="rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 px-3 py-2 text-sm"
                                    >
                                        Ảnh mặc định
                                    </button>
                                </div>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0]
                                        if (!file) return
                                        const reader = new FileReader()
                                        reader.onload = () => {
                                            const result = typeof reader.result === 'string' ? reader.result : ''
                                            if (!result) return
                                            setSettings((s) => ({...s, imageUrl: result}))
                                        }
                                        reader.readAsDataURL(file)
                                    }}
                                />

                                <input
                                    value={settings.imageUrl}
                                    onChange={(e) => setSettings((s) => ({...s, imageUrl: e.target.value}))}
                                    placeholder="https://..."
                                    className="w-full rounded-xl bg-black/30 border border-white/10 px-3 py-2 text-sm outline-none focus:border-white/25"
                                />
                            </div>
                        ) : (
                            <div className="mt-3 space-y-2">
                                <div className="text-xs text-white/80">
                                    Chọn bộ màu (nền + chữ) theo phong cách pastel.
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    {PASTEL_THEMES.map((t) => (
                                        <button
                                            key={t.id}
                                            type="button"
                                            onClick={() => setSettings((s) => ({...s, themeId: t.id}))}
                                            className={[
                                                'rounded-xl border p-2 text-left',
                                                settings.themeId === t.id
                                                    ? 'border-white/30 bg-white/10'
                                                    : 'border-white/10 bg-white/5 hover:bg-white/10'
                                            ].join(' ')}
                                        >
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className="h-8 w-8 rounded-lg border border-black/10"
                                                    style={{backgroundColor: t.bg}}
                                                />
                                                <div className="min-w-0">
                                                    <div className="text-sm font-medium">{t.name}</div>
                                                    <div className="text-[11px] text-white/70 truncate">
                                                        Chữ: {t.fg.toUpperCase()}
                                                    </div>
                                                </div>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="mt-3 space-y-1">
                            <div className="flex items-center justify-between">
                                <div className="text-sm">Độ loãng</div>
                                <div className="text-xs text-white/70">{settings.washout}%</div>
                            </div>
                            <input
                                type="range"
                                min={0}
                                max={100}
                                value={settings.washout}
                                onChange={(e) =>
                                    setSettings((s) => ({...s, washout: Number(e.target.value)}))
                                }
                                className="w-full"
                            />
                            <div className="text-[11px] text-white/60">
                                {settings.mode === 'image'
                                    ? 'Tăng để nền ảnh tối hơn (dễ đọc chữ).'
                                    : 'Tăng để nền màu nhạt hơn (êm mắt hơn).'}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}

export default BackgroundImage
