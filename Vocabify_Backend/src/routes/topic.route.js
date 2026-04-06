const router = require('express').Router()
const ctrls = require('../controllers/topic.controller.js')
const {validate, validateMultiple} = require('../middlewares/validate.middleware.js')
const {
    topicSchema,
    topicIdParamSchema,
    topicTitleParamSchema,
    queryTopicSchema
} = require('../schemas/topic.schema.js')

router.get('/', validate(queryTopicSchema, 'query'), ctrls.findAll)
router.get('/exist/:title', validate(topicTitleParamSchema, 'params'), ctrls.checkTopicName)
router.post('/', validate(topicSchema, 'body'), ctrls.create)
router.put(
    '/:id',
    validateMultiple({params: topicIdParamSchema, body: topicSchema}),
    ctrls.updateById
)
router.delete('/:id', validate(topicIdParamSchema, 'params'), ctrls.deleteTopic)
module.exports = router
