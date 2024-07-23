const DB = require('../db/dbs');


module.exports = {


    async find(userId) {
        try {
            console.log('Fetching user with userId:', userId); // 打印传入的 userId
            let result = await DB.query2('SELECT avatar, userName FROM user WHERE user_id = ?', [userId]);
            console.log('Query result:', result);
            return result.length > 0 ? result[0] : [];
        } catch (error) {
            console.error('Error in find method:', error);
            throw new Error('SQL ERROR');
        }
    },


    async addpost({ postId, userId, comment, userImage, userName }) {
        try {
            console.log('Adding post with data:', { postId, userId, comment, userImage, userName }); // 打印插入的数据
            // 执行插入操作
            await DB.query2(
                'INSERT INTO comment (post_id, user_id, comment, userImage, userName) VALUES (?, ?, ?, ?, ?)',
                [postId, userId, comment, userImage, userName]
            );
        } catch (error) {
            console.error('Error in addpost method:', error);
            throw new Error('SQL ERROR');
        }
    },

    async getComment(id, offset = 0, limit = 10) {
        console.log('Fetching comments for post ID:', id); // 新增调试信息
        try {
            const query = `
            SELECT comment, userName, userImage, created_at, location, liked_count, isSelected
            FROM comment
            WHERE post_id = ?
            ORDER BY liked_count DESC, created_at DESC
            LIMIT ? OFFSET ?
        `;
            const rows = await DB.query2(query, [id, limit, offset]);

            // 输出查询结果到控制台
            console.log('Database rows:', rows); // 新增调试信息

            if (rows.length > 0) {
                // 处理并返回所有评论
                const comments = rows.map(item => ({
                    comment: item.comment,
                    userName: item.userName,
                    userImage: item.userImage,
                    day: item.created_at,
                    place: item.location,
                    loveImage: "../../static/love.png",
                    isLiked: false,
                    likes: item.likes
                }));

                // 输出处理后的结果到控制台
                console.log('Processed comments:', comments); // 新增调试信息

                return comments;
            } else {
                console.log('No items found with the given id.'); // 新增调试信息
                return [];
            }
        } catch (error) {
            console.error('Error in getComment method:', error);
            throw new Error('SQL ERROR');
        }
    }


};