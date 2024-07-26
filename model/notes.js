// model/items.js
const DB = require('../db/dbs');

module.exports = {

    async getItems(uid) {
        try {
            // 查询数据库
            const rows = await DB.query2("SELECT post_id, image_url, user_image, username, title FROM post WHERE uid = ? ORDER BY created_at DESC ", [uid]);

            // 处理查询结果
            return rows.map(item => ({
                id: item.post_id,
                itemImage: item.image_url,
                intro: item.title,
                userImage: item.user_image,
                text: item.username,
            }));
        } catch (error) {
            console.error('Error in getItems method:', error);
            throw new Error('SQL ERROR');
        }
    },

    async getItemslike(Uid) {
        try {
            // 按时间排序获取用户点赞的帖子 ID
            const likedPosts = await DB.query2(
                'SELECT post_id FROM user_like WHERE user_id = ? AND isLiked = 1 ORDER BY updated_at DESC',
                [Uid]
            );

            if (likedPosts.length === 0) {
                return [];
            }

            // 提取帖子 ID，并生成用于 SQL 查询的占位符
            const postIds = likedPosts.map(row => row.post_id);
            const placeholders = postIds.map(() => '?').join(',');

            // 查询帖子内容，并根据排序的帖子 ID 顺序返回结果
            const query = `SELECT post_id, image_url, title, user_image, username
                       FROM post
                       WHERE post_id IN (${placeholders})
                       ORDER BY FIELD(post_id, ${postIds.map(() => '?').join(',')})`;

            // 合并帖子 ID 列表，用于排序
            const items2 = await DB.query2(query, [...postIds, ...postIds]);

            // 处理查询结果
            const lItems = items2.map(item => ({
                id: item.post_id,
                itemImage: item.image_url,
                intro: item.title,
                userImage: item.user_image,
                text: item.username
            }));

            return lItems;
        } catch (error) {
            console.error('Error in getItemslike:', error);
            throw error;
        }
    },

    async deletePost(postId) {
        try {
            // 执行删除操作
            const result = await DB.query2("DELETE FROM post WHERE post_id = ?", [postId]);

            // 检查删除结果
            if (result.affectedRows > 0) {
                return { success: true, message: '删除成功' };
            } else {
                return { success: false, message: '未找到对应的笔记' };
            }
        } catch (error) {
            console.error('Error in deletePost method:', error);
            throw new Error('SQL ERROR');
        }
    },

    async countLikes(uid) {
        console.log('countLikes called with uid:', uid);

        try {
            // 执行查询操作以获取所有相关帖子的点赞数量
            const rows = await DB.query2('SELECT liked_count FROM post WHERE uid = ?', [uid]);

            // 检查查询结果
            console.log('Query result:', rows);

            // 确保 rows 是一个数组类型，并从中提取每一项
            if (Array.isArray(rows)) {
                // 计算总的点赞数量
                const totalLikes = rows.reduce((sum, row) => sum + (parseInt(row.liked_count) || 0), 0);

                console.log('Total like count:', totalLikes);

                return { success: true, likeCount: totalLikes };
            } else {
                console.error('Query did not return an array of results.');
                return { success: false, likeCount: 0 };
            }
        } catch (error) {
            console.error('Error in countLikes method:', error);
            throw new Error('SQL ERROR');
        }
    }



};