const fs = require('fs');

if (fs.existsSync('config.env')) {
    require('dotenv').config({ path: './config.env' });
} else {
    require('dotenv').config();
}

module.exports = {
    SESSION_ID: process.env.SESSION_ID || 'Your SESSION ID Put',
    PORT: process.env.PORT || '8000',
    SESSION_NAME: process.env.SESSION_NAME || 'hasi',
    POSTGRESQL_URL: process.env.POSTGRESQL_URL || ''
};
