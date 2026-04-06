import {Plus} from 'lucide-react'
import React, {useState, useEffect, useCallback} from 'react'
import {useModal} from '../../contexts/ModalContext'
import type {ITopic} from '../../types/topics.type'
import topicApi from '../../api/topicApi'
import type {ICommonResponse} from '../../types/response.type'
import {useNotification} from '../../contexts/NotificationContext'

interface FormData {
    name: string
    color: string
}

interface Props {
    type?: 'Create' | 'Edit'
    topicEdit?: ITopic | null
    onSuccess: () => void
}

const CreateOrEditTopicTopic = ({onSuccess, type = 'Create', topicEdit = null}: Props) => {
    const {closeModal} = useModal()
    const {showNotification} = useNotification()
    const [formData, setFormData] = useState<FormData>({name: '', color: '#3B82F6'})
    const [isFocused, setIsFocused] = useState(false)
    const [showCustomPicker, setShowCustomPicker] = useState(false)
    const [isInvalidColor, setIsInvalidColor] = useState(false)
    const [isValidName, setIsValidName] = useState(true)

    const colors: string[] = [
        '#3B82F6',
        '#8B5CF6',
        '#EC4899',
        '#EF4444',
        '#F59E0B',
        '#10B981',
        '#06B6D4',
        '#6366F1',
        '#14B8A6',
        '#F97316',
        '#84CC16',
        '#EAB308'
    ]

    // useEffect để theo dõi mã màu và kiểm tra tính hợp lệ
    useEffect(() => {
        const isValidHex = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/
        const isValidColor = formData.color.trim() === '' || isValidHex.test(formData.color.trim())
        setIsInvalidColor(!isValidColor)
    }, [formData.color])

    const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({...formData, color: e.target.value})
    }

    const handleColorSelect = (color: string) => {
        setFormData({...formData, color})
        setShowCustomPicker(false)
    }

    const handleSubmit = () => {
        if (!formData.name?.trim() || !formData.color.trim() || isInvalidColor || !isValidName) {
            return
        }
        const data = {
            title: formData.name,
            color: formData.color
        }
        if (type === 'Edit') {
            if (!topicEdit?.id) {
                return
            }
            const fetchData = async () => {
                const response: ICommonResponse = await topicApi.update(topicEdit.id, data)
                showNotification(response.success ? 'success' : 'error', response.message)
                if (response.success) {
                    closeModal()
                    onSuccess()
                }
            }
            fetchData()
        } else {
            const fetchData = async () => {
                const response: ICommonResponse = await topicApi.create(data)
                showNotification(response.success ? 'success' : 'error', response.message)
                if (response.success) {
                    closeModal()
                    onSuccess()
                }
            }
            fetchData()
        }
    }

    const handleCancel = useCallback(() => {
        closeModal()
    }, [])

    const handleBlurNameInput = useCallback(async () => {
        setIsFocused(false)
        if (formData.name.trim().length && type === 'Create') {
            const response: ICommonResponse = await topicApi.checkExist(formData.name)
            setIsValidName(response.success)
            console.log(response)
        }
    }, [formData.name])

    const handleFocusNameInput = useCallback(async () => {
        setIsFocused(true)
        setIsValidName(true)
    }, [formData.name])

    useEffect(() => {
        if (type === 'Edit' && topicEdit) {
            setFormData({
                name: topicEdit?.title,
                color: topicEdit?.color
            })
        }
    }, [type, topicEdit])

    return (
        <div className="flex w-md flex-col items-center justify-center h-full text-center">
            <div className="backdrop-blur-xl bg-white/10 rounded-xl border border-white/20 p-8 w-full">
                <h2 className="text-2xl font-bold text-[rgb(var(--app-fg-rgb))] mb-6">
                    {type === 'Create' ? 'Create New Topic' : 'Edit Topic'}
                </h2>

                <div className="mb-6">
                    <label className="block text-[rgb(var(--app-fg-rgb))] text-left mb-2 text-sm font-medium">
                        Topic Name
                    </label>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        onFocus={handleFocusNameInput}
                        onBlur={handleBlurNameInput}
                        placeholder="Enter topic name..."
                        className={`w-full px-4 py-3 rounded-lg bg-white/5 border
                            ${
                                isValidName === false
                                    ? 'border-red-500'
                                    : isFocused
                                    ? 'border-white/40'
                                    : 'border-white/20'
                            }
                            text-[rgb(var(--app-fg-rgb))] placeholder:text-[rgba(var(--app-fg-rgb),0.5)] focus:outline-none transition-all duration-200`}
                    />
                    <span
                        className={`${
                            !isValidName ? 'block' : 'hidden'
                        } text-red-500 text-sm text-start px-1`}
                    >
                        Name already exists
                    </span>
                </div>

                {/* Select color */}
                <div className="mb-6">
                    <label className="block text-[rgb(var(--app-fg-rgb))] text-left mb-3 text-sm font-medium">
                        Choose Color
                    </label>

                    <div className="grid grid-cols-6 gap-2 mb-3">
                        {colors.map((color) => (
                            <button
                                key={color}
                                onClick={() => handleColorSelect(color)}
                                className={`w-full cursor-pointer aspect-square rounded-lg transition-all duration-200 hover:scale-110 ${
                                    formData.color === color
                                        ? 'ring-2 ring-white ring-offset-2 ring-offset-transparent'
                                        : ''
                                }`}
                                style={{backgroundColor: color}}
                            />
                        ))}
                    </div>

                    {/* Custom color picker */}
                    <div className="flex items-center gap-2 h-10">
                        <button
                            onClick={() => setShowCustomPicker(!showCustomPicker)}
                            className="px-4 cursor-pointer py-2 rounded-lg bg-white/5 border border-white/20 text-[rgb(var(--app-fg-rgb))] text-sm hover:bg-white/10 transition-all duration-200 h-full"
                        >
                            {showCustomPicker ? 'Hide' : 'Customize Color'}
                        </button>

                        {showCustomPicker && (
                            <div className="flex items-center gap-2 flex-1 h-full">
                                <input
                                    type="color"
                                    value={formData.color}
                                    onChange={handleColorChange}
                                    className="w-12 h-full rounded cursor-pointer border border-white/20"
                                />
                                <input
                                    type="text"
                                    value={formData.color}
                                    onChange={handleColorChange}
                                    placeholder="#000000"
                                    className={`flex-1 h-full px-3 py-2 rounded-lg bg-white/5 border text-[rgb(var(--app-fg-rgb))] text-sm focus:outline-none transition-all duration-200 ${
                                        isInvalidColor
                                            ? 'border-red-500 focus:border-red-400'
                                            : 'border-white/20 focus:border-white/40'
                                    }`}
                                />
                            </div>
                        )}
                    </div>

                    {/* Preview color selected */}
                    <div className="mt-3 flex items-center gap-2 text-sm text-[rgba(var(--app-fg-rgb),0.7)]">
                        <span>Current color:</span>
                        <div
                            className="w-6 h-6 rounded border border-white/20"
                            style={{backgroundColor: formData.color}}
                        />
                        <span className="font-mono">{formData.color}</span>
                    </div>
                </div>

                {/* Buttons */}
                <div className="flex gap-3 mt-8">
                    <button
                        onClick={handleCancel}
                        className="flex-1 cursor-pointer px-6 py-3 rounded-lg bg-white/5 border border-white/20 text-[rgb(var(--app-fg-rgb))] hover:bg-white/10 transition-all duration-200"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={!formData.name.trim() || isInvalidColor || !isValidName}
                        className="flex-1 disabled:opacity-30 disabled:hover:bg-white/20 disabled:cursor-not-allowed cursor-pointer backdrop-blur-xl bg-white/20 hover:bg-white/30 rounded-xl px-6 py-3 border border-white/30 transition-all duration-300 flex items-center justify-center gap-2"
                    >
                        <Plus className="w-5 h-5 text-[rgb(var(--app-fg-rgb))]" strokeWidth={2.5} />
                        <span className="text-[rgb(var(--app-fg-rgb))] font-semibold">
                            {type === 'Create' ? 'Create Topic' : 'Edit Topic'}
                        </span>
                    </button>
                </div>
            </div>
        </div>
    )
}

export default CreateOrEditTopicTopic
