const topicRoutes = require('./topic.route')
const paragraphRoutes = require('./paragraph.route')
const {notFoundHandler, errorHandler} = require('../middlewares/error.middleware')

const initRoute = (app) => {
    app.use('/api/v1/topics', topicRoutes)
    app.use('/api/v1/paragraphs', paragraphRoutes)

    // Error Handler
    app.use(notFoundHandler)
    app.use(errorHandler)
}

module.exports = initRoute
