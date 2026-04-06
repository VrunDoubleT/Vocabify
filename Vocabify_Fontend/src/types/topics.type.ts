export interface ITopic {
    id: number
    title: string
    color: string
    paragraph_count: number
    createdAt: string
}

export interface ITopicBasic {
    id: number
    title: string
    color: string
}

export interface ITopicFormData {
    title: string
    color: string
}
