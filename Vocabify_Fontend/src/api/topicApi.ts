import axios from 'axios'
import axiosClient from './axiosClient'
import type {ITopicFormData} from '../types/topics.type'

const topicApi = {
    getAll: async (query?: {sortBy?: string; order?: string; search?: string}) => {
        try {
            const response = await axiosClient.get('/topics', {
                params: query
            })
            return response.data
        } catch (err) {
            if (axios.isAxiosError(err)) {
                return err.response?.data
            }
        }
    },
    checkExist: async (title: string) => {
        try {
            const response = await axiosClient.get(`/topics/exist/${title}`)
            return response.data
        } catch (err) {
            if (axios.isAxiosError(err)) {
                return err.response?.data
            }
        }
    },
    create: async (data: ITopicFormData) => {
        try {
            const response = await axiosClient.post(`/topics`, data)
            return response.data
        } catch (err) {
            if (axios.isAxiosError(err)) {
                return err.response?.data
            }
        }
    },
    update: async (id: number, data: ITopicFormData) => {
        try {
            const response = await axiosClient.put(`/topics/${id}`, data)
            return response.data
        } catch (err) {
            if (axios.isAxiosError(err)) {
                return err.response?.data
            }
        }
    },
    delete: async (id: number) => {
        try {
            const response = await axiosClient.delete(`/topics/${id}`)
            return response.data
        } catch (err) {
            if (axios.isAxiosError(err)) {
                return err.response?.data
            }
        }
    }
}

export default topicApi
