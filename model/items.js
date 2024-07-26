const DB = require('../db/dbs');

let allItems = []; // 用于存储从数据库获取的所有项

// 随机打乱数组顺序
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

module.exports = {
    async getItems(page = 1, limit = 8, userId) {
        try {
            const rows = await DB.query2(
                `SELECT p.post_id, p.image_url, p.title, p.user_image, p.username, COALESCE(p.liked_count, 0) as liked_count,
                        COALESCE(ul.isLiked, 0) as isLiked
                 FROM post p
                 LEFT JOIN user_like ul ON p.post_id = ul.post_id AND ul.user_id = ?
                 LIMIT ? OFFSET ?`,
                [userId, limit, (page - 1) * limit]
            );
            console.log('Rows fetched from database:', rows); // Debug log

            let items = rows.map(item => ({
                id: item.post_id,
                itemImage: item.image_url,
                intro: item.title,
                userImage: item.user_image,
                text: item.username,
                isLiked: item.isLiked,
                loveImage: item.isLiked ? "../../static/love2.png" : "../../static/love.png",
                liked_count: item.liked_count,
            }));
            console.log('Items processed:', items); // Debug log

            // 对项进行随机排序
            shuffleArray(items);

            return items;
        } catch (error) {
            console.error('Error in getItems method:', error);
            throw new Error('SQL ERROR');
        }
    },

    // async getItems(page = 1, limit = 8, userId) {
    //     if (allItems.length === 0) {
    //         // 需要传递 Uid 获取数据
    //         let Uid = userId;
    //         await this.fetchAllItems(Uid); // 初始化时获取所有数据
    //     }

    //     // 计算分页起始索引和终止索引
    //     const startIndex = (page - 1) * limit;
    //     const endIndex = startIndex + limit;

    //     // 获取当前页的数据
    //     const itemsToReturn = allItems.slice(startIndex, endIndex);

    //     console.log(`Returning items for page ${page}, limit ${limit}:`, itemsToReturn.length); // Debug log
    //     return itemsToReturn;
    // }
};
