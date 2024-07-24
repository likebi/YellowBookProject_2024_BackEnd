// model/items.js
const DB = require('../db/dbs');

module.exports = {
    async getItems(page = 1, limit = 6) {
        const offset = (page - 1) * limit;
        try {
            const rows = await DB.query2(
                `SELECT post_id, image_url, title, user_image, username FROM post LIMIT ?, ?`,
                [offset, limit]
            );
            return rows.map(item => ({
                id: item.post_id,
                itemImage: item.image_url,
                intro: item.title,
                userImage: item.user_image,
                text: item.username,
                loveImage: "../../static/love.png",
                isLiked: false
            }));
        } catch (error) {
            console.error('Error in getItems method:', error);
            throw new Error('SQL ERROR');
        }
    }
};
