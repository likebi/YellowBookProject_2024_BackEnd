// model/items.js
const DB = require('../db/dbs');
const UserInfo = require('../model/userlgn')

module.exports = {

    async getItems(uid, nickName, userimage) {
        try {
            // 查询数据库
            const rows = await DB.query2("SELECT post_id, image_url, title, isLiked, COALESCE(liked_count, 0) as liked_count FROM post WHERE uid = ? ORDER BY created_at DESC ", [uid]);

            // 处理查询结果
            return rows.map(item => ({
                id: item.post_id,
                itemImage: item.image_url,
                intro: item.title,
                userImage: item.user_image,
                text: item.username,
                loveImage: item.isLiked ? "../../static/love2.png" : "../../static/love.png",
                liked_count: item.liked_count,
                isLiked: item.isLiked
            }));
        } catch (error) {
            console.error('Error in getItems method:', error);
            throw new Error('SQL ERROR');
        }
    }

};
