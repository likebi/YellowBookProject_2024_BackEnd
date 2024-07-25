const DB = require('../db/dbs');

let allItems = []; // 用于存储从数据库获取的所有项

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

module.exports = {
    async fetchAllItems() {
        try {
            const rows = await DB.query2(
                `SELECT post_id, image_url, title, user_image, username, isLiked, liked_count FROM post`
            );
            console.log('Rows fetched from database:', rows.length); // Debug log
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
            console.log('All items processed:', allItems.length); // Debug log

            // 对所有项进行随机排序
            shuffleArray(allItems);
        } catch (error) {
            console.error('Error in fetchAllItems method:', error);
            throw new Error('SQL ERROR');
        }
    },

    async getItems(page = 1, limit = 8) {
        if (allItems.length === 0) {
            await this.fetchAllItems(); // 初始化时获取所有数据
        }

        // 计算分页起始索引和终止索引
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;

        // 获取当前页的数据
        const itemsToReturn = allItems.slice(startIndex, endIndex);

        console.log(`Returning items for page ${page}, limit ${limit}:`, itemsToReturn.length); // Debug log
        return itemsToReturn;
    }
};
