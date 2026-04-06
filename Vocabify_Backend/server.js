const express = require('express')
const cors = require('cors')
const initDb = require('./src/init/initDb')
const initRoute = require('./src/routes')

const app = express()
const PORT = 3000

initDb()

app.use(express.json())
app.use(
    cors({
        origin: 'http://localhost:5173',
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        allowedHeaders: ['Content-Type'],
        credentials: true
    })
)

initRoute(app)

app.get('/paragraphs', (req, res) => {
    try {
        // Lấy paragraphs kèm topic
        const paragraphs = db
            .prepare(
                `
      SELECT p.id, p.title, p.difficulty, p.completed, p.topic_id, 
             t.title AS topic_title, t.color AS topic_color
      FROM paragraphs p
      JOIN topics t ON p.topic_id = t.id
      ORDER BY t.id, p.id
    `
            )
            .all()

        // Chuẩn bị statement lấy tổng số câu & số câu cần nghe lại
        const sentenceStatsStmt = db.prepare(`
      SELECT 
        COUNT(*) as sentence_count,
        SUM(CASE WHEN review_flag = 1 THEN 1 ELSE 0 END) as review_count
      FROM sentences
      WHERE paragraph_id = ?
    `)

        // Gom paragraphs vào theo topic
        const topicsMap = {}

        for (const p of paragraphs) {
            if (!topicsMap[p.topic_id]) {
                topicsMap[p.topic_id] = {
                    id: p.topic_id,
                    title: p.topic_title,
                    color: p.topic_color,
                    paragraphs: []
                }
            }

            const stats = sentenceStatsStmt.get(p.id)

            topicsMap[p.topic_id].paragraphs.push({
                id: p.id,
                title: p.title,
                difficulty: p.difficulty,
                completed: !!p.completed,
                sentence_count: stats.sentence_count || 0,
                review_count: stats.review_count || 0
            })
        }

        const result = Object.values(topicsMap)

        res.json({
            success: true,
            message: 'Success',
            topics: result
        })
    } catch (err) {
        console.error(err)
        res.status(500).json({message: 'Error fetching paragraphs'})
    }
})

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
})
