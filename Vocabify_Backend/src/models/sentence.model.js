const db = require('../config/db.config')

const createSentenceTable = () => {
    db.prepare(
        `
        CREATE TABLE IF NOT EXISTS sentences (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            paragraph_id INTEGER NOT NULL,
            order_num INTEGER NOT NULL,
            content TEXT NOT NULL,
            review_flag INTEGER NOT NULL DEFAULT 0,
            FOREIGN KEY(paragraph_id) REFERENCES paragraphs(id)
        )
    `
    ).run()
}

module.exports = createSentenceTable
