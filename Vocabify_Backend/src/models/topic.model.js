const db = require('../config/db.config')

const createTopicTable = () => {
    db.prepare(
        `
        CREATE TABLE IF NOT EXISTS topics (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            color TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `
    ).run()
}

module.exports = createTopicTable
