const errorHandler = (err, req, res, next) => {
    // If Boom Error
    if (err.isBoom) {
        const {statusCode, payload} = err.output
        console.error(err.stack) // Log error in server side
        return res.status(statusCode).json({
            success: false,
            message: payload.message,
            ...payload
        })
    }

    console.error(err.stack)
    const statusCode = err.statusCode || 500
    const message = err.message || 'Internal Server Error'
    res.status(statusCode).json({
        success: false,
        message
    })
}

const notFoundHandler = (req, res, next) => {
    const error = new Error(`Route Not Found - ${req.originalUrl}`)
    error.statusCode = 404
    next(error)
}

module.exports = {
    errorHandler,
    notFoundHandler
}
