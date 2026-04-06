const db = require('../config/db.config')

const createParagraphTable = () => {
    db.prepare(
        `
        CREATE TABLE IF NOT EXISTS paragraphs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            topic_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            difficulty INTEGER NOT NULL DEFAULT 1,
            completed INTEGER NOT NULL DEFAULT 0,
            FOREIGN KEY(topic_id) REFERENCES topics(id)
        )
    `
    ).run()
}

module.exports = createParagraphTable
