// model/items.js
const DB = require('../db/dbs');
const UserInfo = require('../model/userlgn')

module.exports = {
    async getItems(uid, nickName, userimage) {
        try {
            // 查询数据库
            const rows = await DB.query2("SELECT post_id, image_url, title FROM post WHERE uid=? LIMIT 6", [uid]);
    
            // 处理查询结果
            return rows.map(item => ({
                id: item.post_id,
                itemImage: item.image_url,
                intro: item.title,
                userImage: userimage,
                text: nickName,
                loveImage: "../../static/love.png",
                isLiked: false
            }));
        } catch (error) {
            console.error('Error in getItems method:', error);
            throw new Error('SQL ERROR');
        }
    }
    
};
