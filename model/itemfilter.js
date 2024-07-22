// model/itemfilter.js
//过滤标签搜索输出
const DB = require('../db/dbs');

module.exports = {
    async getItemsByTags(tags) {
        try {
            const rows = await DB.query2("SELECT post_id, image_url, title, user_image, username FROM post WHERE tags = ?", [tags]);
            return rows.map(item => ({
                id: item.post_id,
                itemImage: item.image_url,
                intro: item.title,
                tags: item.tags,
                userImage: item.user_image,
                text: item.username,
                loveImage: "../../static/love.png",
                isLiked: false
            }));
        } catch (error) {
            console.error('Error in getItemsByTags method:', error);
            throw new Error('SQL ERROR');
        }
    }
};
