const db = require('../config/db.config')
const Boom = require('@hapi/boom')

const create = async (req, res, next) => {
    try {
        const {topic_id, title, text, difficulty} = req.body

        // 1️⃣ Check if the topic exists
        const topicStmt = db.prepare('SELECT id FROM topics WHERE id = ?')
        const topic = topicStmt.get(topic_id)
        if (!topic) {
            return res.status(404).json({success: false, message: 'Topic not found'})
        }

        // 2️⃣ Insert a new paragraph
        const insertParagraph = db.prepare(
            'INSERT INTO paragraphs (topic_id, title, difficulty, completed) VALUES (?, ?, ?, ?)'
        )
        const result = insertParagraph.run(topic_id, title.trim(), difficulty || 1, 0)

        const paragraphId = result.lastInsertRowid

        // 3️⃣ Split the input text into clean sentences
        const sentences = text
            // Split by punctuation marks (. , ! ?) followed by spaces or newlines
            .split(/(?<=[.!?,])(?:\s+|\n+)/)
            // Clean each sentence
            .map(
                (s) =>
                    s
                        .trim() // remove extra spaces at the start and end
                        .replace(/[.!?,]+$/g, '') // remove punctuation marks at the end
                        .replace(/\s+/g, ' ') // normalize multiple spaces into one
            )
            // Filter out empty sentences (in case of consecutive punctuation)
            .filter((s) => s.length > 0)

        // 4️⃣ Insert all sentences into the database
        const insertSentence = db.prepare(
            'INSERT INTO sentences (paragraph_id, order_num, content) VALUES (?, ?, ?)'
        )
        const insertMany = db.transaction((sentences) => {
            sentences.forEach((sentence, index) => {
                insertSentence.run(paragraphId, index + 1, sentence)
            })
        })
        insertMany(sentences)

        // 5️⃣ Send success response
        res.json({
            success: true,
            message: 'Paragraph and sentences saved successfully!',
            paragraphId,
            sentencesCount: sentences.length
        })
    } catch (error) {
        // 6️⃣ Forward any unexpected errors to the error handler middleware
        next(error)
    }
}

const findAllGroupedByTopic = async (req, res, next) => {
    try {
        // 1️⃣ Lấy toàn bộ paragraph cùng thông tin topic và thống kê câu
        const query = `
            SELECT 
                p.id AS paragraph_id,
                p.topic_id,
                p.title AS paragraph_title,
                p.difficulty,
                p.completed,
                COUNT(s.id) AS total_sentences,
                SUM(CASE WHEN s.review_flag = 1 THEN 1 ELSE 0 END) AS review_count,
                t.title AS topic_title,
                t.color AS topic_color
            FROM paragraphs p
            LEFT JOIN sentences s ON s.paragraph_id = p.id
            LEFT JOIN topics t ON t.id = p.topic_id
            GROUP BY p.id
            ORDER BY t.id, p.id DESC
        `
        const stmt = db.prepare(query)
        const rows = stmt.all()

        // 2️⃣ Gom nhóm theo topic_id
        const topicsMap = new Map()
        for (const row of rows) {
            if (!topicsMap.has(row.topic_id)) {
                topicsMap.set(row.topic_id, {
                    id: row.topic_id,
                    title: row.topic_title,
                    color: row.topic_color,
                    paragraphs: []
                })
            }

            topicsMap.get(row.topic_id).paragraphs.push({
                id: row.paragraph_id,
                title: row.paragraph_title,
                difficulty: row.difficulty,
                completed: row.completed,
                totalSentences: row.total_sentences,
                reviewCount: row.review_count
            })
        }

        // 3️⃣ Chuyển Map → mảng để trả về
        const result = Array.from(topicsMap.values())

        res.json({
            success: true,
            message: 'Paragraph list grouped by topic fetched successfully!',
            data: result
        })
    } catch (error) {
        next(error)
    }
}

const findOne = async (req, res, next) => {
    try {
        const {id} = req.params

        // 1️⃣ Truy vấn thông tin chi tiết đoạn + chủ đề
        const paragraphQuery = `
            SELECT 
                p.id,
                p.topic_id as topicId,
                p.title,
                p.difficulty,
                p.completed,
                t.title AS topicTitle,
                t.color AS topicColor
            FROM paragraphs p
            LEFT JOIN topics t ON t.id = p.topic_id
            WHERE p.id = ?
        `
        const paragraphStmt = db.prepare(paragraphQuery)
        const paragraph = paragraphStmt.get(id)

        if (!paragraph) {
            return res.status(404).json({
                success: false,
                message: 'Paragraph not found'
            })
        }

        // 2️⃣ Truy vấn danh sách câu của đoạn đó
        const sentenceQuery = `
            SELECT 
                id,
                paragraph_id as paragraphId,
                order_num as orderNum,
                content,
                review_flag as reviewFlag
            FROM sentences
            WHERE paragraph_id = ?
            ORDER BY order_num ASC
        `
        const sentenceStmt = db.prepare(sentenceQuery)
        const sentences = sentenceStmt.all(id)

        // 3️⃣ Đếm thống kê
        const totalSentences = sentences.length
        const reviewCount = sentences.filter((s) => s.review_flag === 1).length

        // 4️⃣ Trả dữ liệu về client
        res.json({
            success: true,
            message: 'Paragraph details fetched successfully!',
            data: {
                ...paragraph,
                totalSentences,
                reviewCount,
                sentences
            }
        })
    } catch (error) {
        next(error)
    }
}

const toggleCompleted = async (req, res, next) => {
    try {
        const {id} = req.params

        // 1️⃣ Lấy trạng thái hiện tại của paragraph
        const selectQuery = `
            SELECT completed
            FROM paragraphs
            WHERE id = ?
        `
        const selectStmt = db.prepare(selectQuery)
        const paragraph = selectStmt.get(id)

        if (!paragraph) {
            return res.status(404).json({
                success: false,
                message: 'Paragraph not found'
            })
        }

        // 2️⃣ Toggle trạng thái completed
        const newCompleted = paragraph.completed === 1 ? 0 : 1

        const updateQuery = `
            UPDATE paragraphs
            SET completed = ?
            WHERE id = ?
        `
        const updateStmt = db.prepare(updateQuery)
        const result = updateStmt.run(newCompleted, id)

        if (result.changes === 0) {
            return res.status(400).json({
                success: false,
                message: 'Update failed'
            })
        }

        // 3️⃣ Lấy lại thông tin paragraph sau khi cập nhật
        const detailQuery = `
            SELECT 
                p.id,
                p.topic_id AS topicId,
                p.title,
                p.difficulty,
                p.completed,
                t.title AS topicTitle,
                t.color AS topicColor
            FROM paragraphs p
            LEFT JOIN topics t ON t.id = p.topic_id
            WHERE p.id = ?
        `
        const detailStmt = db.prepare(detailQuery)
        const updatedParagraph = detailStmt.get(id)

        // 4️⃣ Trả về client
        res.json({
            success: true,
            message: 'Paragraph status updated successfully!',
            data: {
                ...updatedParagraph
            }
        })
    } catch (error) {
        next(error)
    }
}

const findDetail = async (req, res, next) => {
    try {
        const {id} = req.params

        // 1️⃣ Lấy thông tin đoạn + chủ đề
        const paragraphQuery = `
            SELECT 
                p.id,
                p.topic_id AS topicId,
                p.title,
                p.difficulty,
                p.completed,
                t.title AS topicTitle,
                t.color AS topicColor
            FROM paragraphs p
            LEFT JOIN topics t ON t.id = p.topic_id
            WHERE p.id = ?
        `
        const paragraphStmt = db.prepare(paragraphQuery)
        const paragraph = paragraphStmt.get(id)

        if (!paragraph) {
            return res.status(404).json({
                success: false,
                message: 'Paragraph not found'
            })
        }

        // 2️⃣ Lấy danh sách câu theo paragraph_id
        const sentenceQuery = `
            SELECT content, review_flag AS reviewFlag
            FROM sentences
            WHERE paragraph_id = ?
            ORDER BY order_num ASC
        `
        const sentenceStmt = db.prepare(sentenceQuery)
        const sentenceRows = sentenceStmt.all(id)

        // 3️⃣ Tạo mảng string & tính thống kê
        const sentences = sentenceRows.map((s) => s.content)
        const totalSentences = sentences.length
        const reviewCount = sentenceRows.filter((s) => s.reviewFlag === 1).length

        // 4️⃣ Gom dữ liệu lại theo nhóm topic / paragraph
        const data = {
            topic: {
                id: paragraph.topicId,
                title: paragraph.topicTitle,
                color: paragraph.topicColor
            },
            paragraph: {
                id: paragraph.id,
                title: paragraph.title,
                difficulty: paragraph.difficulty,
                completed: paragraph.completed,
                totalSentences,
                reviewCount,
                sentences
            }
        }

        return res.json({
            success: true,
            message: 'Paragraph details fetched successfully!',
            data
        })
    } catch (error) {
        console.error('Error fetching paragraph details:', error)
        next(error)
    }
}

module.exports = {
    create,
    findOne,
    findAllGroupedByTopic,
    toggleCompleted,
    findDetail
}
