const router = require('express').Router()
const ctrls = require('../controllers/paragraph.controller')
const {validate} = require('../middlewares/validate.middleware.js')
const {createParagraphSchema} = require('../schemas/paragraph.schema.js')

router.post('/', validate(createParagraphSchema, 'body'), ctrls.create)
router.get('/', ctrls.findAllGroupedByTopic)
router.get('/detail/:id', ctrls.findDetail)
router.get('/:id', ctrls.findOne)
router.put('/:id/toggle', ctrls.toggleCompleted)

module.exports = router
