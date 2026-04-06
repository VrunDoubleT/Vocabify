const path = require('path')
const fs = require('fs')
const os = require('os')
const Database = require('better-sqlite3')

/** Application name used to determine data storage directory. */
const appName = 'ListenUp'

/**
 * Resolves the platform-specific directory for storing app data.
 *
 * @returns {string} Absolute path to the application data directory.
 */
const getAppDataPath = () => {
    switch (process.platform) {
        case 'win32':
            return path.join(process.env.APPDATA, appName) // e.g., C:\Users\<User>\AppData\Roaming\ListenUp
        case 'darwin':
            return path.join(os.homedir(), 'Library', 'Application Support', appName) // macOS path
        default:
            return path.join(os.homedir(), '.config', appName) // Linux / other Unix-like OS
    }
}

/** Ensure the application data directory exists. */
const dataDir = getAppDataPath()
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, {recursive: true})
}

/** Absolute path to the SQLite database file. */
const dbPath = path.join(dataDir, 'mydb.sqlite')

/**
 * Initialize the SQLite database connection.
 * The database will be created automatically if it does not exist.
 *
 * Using `better-sqlite3` for synchronous, fast, and reliable access.
 */
const db = new Database(dbPath)

/** Export the shared database instance for use across the application. */
module.exports = db
