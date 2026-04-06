const Boom = require('@hapi/boom')

const validate =
    (schema, property = 'body') =>
    (req, res, next) => {
        const data = req[property] || {}
        const {error, value} = schema.validate(data, {abortEarly: false})

        if (error) {
            const message = error.details.map((d) => d.message).join(', ')
            return next(Boom.badRequest(message))
        }

        req[`validated${property.charAt(0).toUpperCase() + property.slice(1)}`] = value
        next()
    }

const validateMultiple = (schemas) => (req, res, next) => {
    for (const key of ['body', 'params', 'query']) {
        if (schemas[key]) {
            const data = req[key] || {}
            const {error, value} = schemas[key].validate(data, {abortEarly: false})
            if (error) {
                const message = error.details.map((d) => d.message).join(', ')
                return next(Boom.badRequest(message)) // đồng nhất với validate
            }
            req[`validated${key.charAt(0).toUpperCase() + key.slice(1)}`] = value
        }
    }
    next()
}

module.exports = {validate, validateMultiple}
