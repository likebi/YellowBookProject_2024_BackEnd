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
            // 获取帖子数据和点赞状态
            const postRows = await DB.query2(
                `SELECT p.post_id, p.image_url, p.title, p.uid AS user_id, COALESCE(p.liked_count, 0) as liked_count,
                COALESCE(ul.isLiked, 0) as isLiked
             FROM post p
             LEFT JOIN user_like ul ON p.post_id = ul.post_id AND ul.user_id = ?
             LIMIT ? OFFSET ?`,
                [userId, limit, (page - 1) * limit]
            );

            console.log('Rows fetched from database:', postRows); // Debug log

            if (postRows.length > 0) {
                // 获取所有的 user_id
                const userIds = postRows.map(item => item.user_id);

                // 查询 userinfo 表获取 nickName 和 userAvatar
                const queryUsers = `
            SELECT uid, nickName, userAvatar
            FROM userinfo
            WHERE uid IN (${userIds.map(() => '?').join(',')})
        `;
                const userRows = await DB.query2(queryUsers, userIds);

                // 创建 user_id 到 userinfo 的映射
                const userMap = {};
                userRows.forEach(user => {
                    userMap[user.uid] = {
                        nickName: user.nickName,
                        userAvatar: user.userAvatar
                    };
                });

                // 处理帖子数据
                let items = postRows.map(item => ({
                    id: item.post_id,
                    itemImage: item.image_url,
                    intro: item.title,
                    userImage: userMap[item.user_id] ? userMap[item.user_id].userAvatar : '',
                    text: userMap[item.user_id] ? userMap[item.user_id].nickName : '',
                    isLiked: item.isLiked,
                    loveImage: item.isLiked ? "../../static/love2.png" : "../../static/love.png",
                    liked_count: item.liked_count,
                }));

                console.log('Items processed:', items); // Debug log

                // 对项进行随机排序
                shuffleArray(items);

                return items;
            } else {
                console.log('No items found for the given page and limit.');
                return [];
            }
        } catch (error) {
            console.error('Error in getItems method:', error);
            throw new Error('SQL ERROR');
        }
    }


};