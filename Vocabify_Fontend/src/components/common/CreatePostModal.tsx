import React, {useState} from 'react'
import {useModal} from '../../contexts/ModalContext'

export const CreatePostModal: React.FC = () => {
    const {closeModal} = useModal()
    const [title, setTitle] = useState('')

    const handleSubmit = () => {
        alert(`Đã tạo bài viết: ${title}`)
        closeModal()
    }

    return (
        <div className="bg-transparent w-[680px]">
            <h2 className="text-xl font-semibold mb-3">Tạo bài viết mới</h2>
            <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Tiêu đề bài viết"
                className="border rounded p-2 w-full mb-4"
            />
            <div className="flex justify-end gap-2">
                <button
                    onClick={closeModal}
                    className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
                >
                    Hủy
                </button>
                <button
                    onClick={handleSubmit}
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                    Đăng
                </button>
            </div>
        </div>
    )
}
