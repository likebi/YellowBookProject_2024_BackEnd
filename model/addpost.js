const DB = require('../db/dbs');
const moment = require('moment');

module.exports = {
    
    async insertPost(post_id, uid, image_url, title, location, tags, content) {
        const now = moment();
        const format_posttime = now.format('YYYY-MM-DD HH:mm:ss');
        try {
            let post_result = await DB.query2("INSERT INTO post (post_id, uid, image_url, title, location, tags, created_at, content) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [
                post_id,
                uid,
                image_url,
                title,
                location,
                tags,
                format_posttime,
                content
            ]);
            console.log('Insert result:', post_result);
        } catch (error) {
            console.error('Error in insertPost method:', error);
            throw new Error('SQL ERROR');
        }
    }
}