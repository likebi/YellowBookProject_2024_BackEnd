const DB = require('../db/dbs');

let allItems = []; // 用于存储从数据库获取的所有项
let selectedItems = new Set(); // 用于记录已选中的项ID

module.exports = {
    async fetchAllItems() {
        try {
            const rows = await DB.query2(
                `SELECT post_id, image_url, title, user_image, username, isLiked, liked_count FROM post`
            );
            allItems = rows.map(item => ({
                id: item.post_id,
                itemImage: item.image_url,
                intro: item.title,
                userImage: item.user_image,
                text: item.username,
                loveImage: item.isLiked ? "../../static/love2.png" : "../../static/love.png",
                liked_count: item.liked_count,
                isLiked: item.isLiked
            }));
            console.log('All items fetched:', allItems.length); // Debug log
        } catch (error) {
            console.error('Error in fetchAllItems method:', error);
            throw new Error('SQL ERROR');
        }
    },

    async getItems(page = 1, limit = 6) {
        const offset = (page - 1) * limit;
        try {
            const rows = await DB.query2(
                `SELECT post_id, image_url, title, user_image, username, isLiked, COALESCE(liked_count, 0) as liked_count FROM post LIMIT ?, ?`,
                [offset, limit]
            );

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
