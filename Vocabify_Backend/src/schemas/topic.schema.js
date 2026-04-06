const Joi = require('joi')

const topicSchema = Joi.object({
    title: Joi.string().trim().min(1).required().messages({
        'string.empty': 'Title is required',
        'any.required': 'Title is required'
    }),
    color: Joi.string()
        .trim()
        //Regex for hex
        .pattern(/^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/)
        .required()
        .messages({
            'string.empty': 'Color is required',
            'any.required': 'Color is required',
            'string.pattern.base': 'Color must be a valid HEX code (e.g., #FF0000)'
        })
})

const topicIdParamSchema = Joi.object({
    id: Joi.number().integer().positive().required()
})

const topicTitleParamSchema = Joi.object({
    title: Joi.string().trim().min(1).required()
})

const queryTopicSchema = Joi.object({
    sortBy: Joi.string().valid('title', 'createdAt', 'paragraph_count').default('createdAt'),
    order: Joi.string().valid('asc', 'desc').default('asc'),
    search: Joi.string().allow('').default('')
})

module.exports = {topicSchema, topicIdParamSchema, topicTitleParamSchema, queryTopicSchema}
