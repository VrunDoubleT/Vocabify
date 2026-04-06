const Joi = require('joi')

const createParagraphSchema = Joi.object({
    topic_id: Joi.number().integer().positive().required().messages({
        'number.base': '"topic_id" must be a number',
        'number.integer': '"topic_id" must be an integer',
        'number.positive': '"topic_id" must be a positive number',
        'any.required': '"topic_id" is required'
    }),
    title: Joi.string().trim().min(1).required().messages({
        'string.base': '"title" must be a string',
        'string.empty': '"title" cannot be empty',
        'any.required': '"title" is required'
    }),
    text: Joi.string().trim().min(1).required().messages({
        'string.base': '"text" must be a string',
        'string.empty': '"text" cannot be empty',
        'any.required': '"text" is required'
    }),
    difficulty: Joi.number().integer().min(1).max(3).default(1).messages({
        'number.base': '"difficulty" must be a number',
        'number.min': '"difficulty" must be at least 1',
        'number.max': '"difficulty" cannot be more than 5'
    })
})

module.exports = {
    createParagraphSchema
}
