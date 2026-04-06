const createTopicTable = require('../models/topic.model.js')
const createParagraphTable = require('../models/paragraph.model.js')
const createSentenceTable = require('../models/sentence.model.js')

const initDatabase = () => {
    createTopicTable()
    createParagraphTable()
    createSentenceTable()
}

module.exports = initDatabase
