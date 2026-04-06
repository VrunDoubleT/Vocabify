const db = require('../config/db.config')
const Boom = require('@hapi/boom')

const create = (req, res, next) => {
    try {
        const {title, color} = req.validatedBody

        const stmt = db.prepare('INSERT INTO topics (title, color) VALUES (?, ?)')
        const result = stmt.run(title.trim(), color?.trim() || null)

        if (result.changes === 0) {
            throw Boom.internal('Failed to create topic')
        }

        res.status(201).json({
            success: true,
            message: `Topic created successfully`
        })
    } catch (error) {
        next(error)
    }
}

const checkTopicName = (req, res, next) => {
    try {
        const {title} = req.params

        const stmt = db.prepare(`
            SELECT id, title, color
            FROM topics
            WHERE title = ?
        `)
        const topic = stmt.get(title.trim())

        if (topic) {
            throw Boom.conflict(`Topic with title "${title}" already exists`)
        }

        // If topic name is not exist -> response success
        res.json({
            success: true,
            message: `Topic title "${title}" is available`
        })
    } catch (err) {
        next(err)
    }
}

const findAll = (req, res, next) => {
    try {
        // Validate query params
        const {sortBy, order, search} = req.validatedQuery

        const stmt = db.prepare(`
            SELECT 
                t.id, 
                t.title, 
                t.color, 
                COUNT(p.id) AS paragraph_count,
                t.createdAt
            FROM topics t
            LEFT JOIN paragraphs p ON t.id = p.topic_id
            WHERE t.title LIKE ?
            GROUP BY t.id
            ORDER BY 
                ${
                    sortBy === 'paragraph_count' ? 'paragraph_count' : `t.${sortBy}`
                } ${order.toUpperCase()}
        `)

        const topics = stmt.all(`%${search}%`)

        res.json({
            success: true,
            message: 'Success',
            topics
        })
    } catch (error) {
        next(error)
    }
}

const findOne = async (req, res) => {
    const {id} = req.validatedParams
    const stmt = db.prepare('SELECT * FROM topics WHERE id = ?')
    const topic = stmt.get(id)

    if (!topic) {
        return res.status(404).json({success: false, message: 'Topic not found'})
    }

    res.json({
        success: true,
        message: 'Success',
        topic
    })
}

const updateById = async (req, res) => {
    const {id} = req.validatedParams
    const {title, color} = req.validatedBody

    const stmt = db.prepare('UPDATE topics SET title = ?, color = ? WHERE id = ?')
    const result = stmt.run(title.trim(), color, id)

    if (result.changes === 0) {
        return res.status(404).json({message: 'Topic not found'})
    }

    res.json({
        success: true,
        message: 'Topic updated successfully!'
    })
}

const deleteTopic = (req, res, next) => {
    try {
        const {id} = req.validatedParams

        const stmtSelect = db.prepare(`
            SELECT t.id, t.title, COUNT(p.id) AS paragraph_count
            FROM topics t
            LEFT JOIN paragraphs p ON t.id = p.topic_id
            WHERE t.id = ?
            GROUP BY t.id
        `)
        const topic = stmtSelect.get(id)

        if (!topic) {
            throw Boom.notFound('Topic not found')
        }
        if (topic.paragraph_count > 0) {
            throw Boom.conflict('Cannot delete topic because it has paragraphs')
        }
        const stmtDelete = db.prepare('DELETE FROM topics WHERE id = ?')
        const result = stmtDelete.run(id)

        if (result.changes === 0) {
            throw Boom.internal('Failed to delete topic')
        }

        res.json({
            success: true,
            message: 'Topic deleted successfully',
            data: {id, title: topic.title}
        })
    } catch (err) {
        next(err)
    }
}

module.exports = {
    create,
    findAll,
    findOne,
    updateById,
    checkTopicName,
    deleteTopic
}
