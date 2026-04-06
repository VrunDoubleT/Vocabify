import axios from 'axios'
import axiosClient from './axiosClient'

const paragraphApi = {
    create: async (data: any) => {
        try {
            const response = await axiosClient.post('/paragraphs', data)
            return response.data
        } catch (err) {
            if (axios.isAxiosError(err)) {
                return err.response?.data
            }
        }
    },
    getAll: async () => {
        try {
            const response = await axiosClient.get('/paragraphs')
            return response.data
        } catch (err) {
            if (axios.isAxiosError(err)) {
                return err.response?.data
            }
        }
    },
    findOne: async (id: number) => {
        try {
            const response = await axiosClient.get(`/paragraphs/${id}`)
            return response.data
        } catch (err) {
            if (axios.isAxiosError(err)) {
                return err.response?.data
            }
        }
    },
    findDetail: async (id: number) => {
        try {
            const response = await axiosClient.get(`/paragraphs/detail/${id}`)
            return response.data
        } catch (err) {
            if (axios.isAxiosError(err)) {
                return err.response?.data
            }
        }
    },
    toggleCompleted: async (id: number) => {
        try {
            const response = await axiosClient.put(`/paragraphs/${id}/toggle`)
            return response.data
        } catch (err) {
            if (axios.isAxiosError(err)) {
                return err.response?.data
            }
        }
    }
}

export default paragraphApi
