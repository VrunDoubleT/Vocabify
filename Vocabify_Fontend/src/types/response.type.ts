import type {IParagraphDetail} from './paragraph.type'
import type {ITopic, ITopicBasic} from './topics.type'

export interface ICommonResponse {
    success: boolean
    message: string
}

export interface IGetAllTopicResponse extends ICommonResponse {
    topics: ITopic[]
}

export interface IGetParagraphDetailResponse extends ICommonResponse {
    data: {
        topic: ITopicBasic
        paragraph: IParagraphDetail
    }
}
