const DB = require('../db/dbs');
const { format } = require('date-fns');

module.exports = {

    async find(userId) {
        try {
            console.log('Fetching user with userId:', userId);
            let result = await DB.query2('SELECT userAvatar, nickName FROM userinfo WHERE uid = ?', [userId]);
            console.log('Query result:', result);
            return result.length > 0 ? result[0] : [];
        } catch (error) {
            console.error('Error in find method:', error);
            throw new Error('SQL ERROR');
        }
    },
    async addpost({ postId, userId, comment, userImage, userName, location }) {
        try {
            const createdAt = format(new Date(), 'yyyy/MM/dd');
            console.log('Adding post with data:', { postId, userId, comment, userImage, userName, createdAt, location });
            await DB.query2(
                'INSERT INTO comment (post_id, user_id, comment, userImage, userName, created_at, location) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [postId, userId, comment, userImage, userName, createdAt, location] // 确保传入所有参数
            );
        } catch (error) {
            console.error('Error in addpost method:', error);
            throw new Error('SQL ERROR');
        }
    },


    async getComment(id, offset = 0, limit = 10) {
        console.log('Fetching comments for post ID:', id);
        try {
            // 确保从 comment 表中选择 user_id 字段
            const queryComments = `
            SELECT comment_id, comment, user_id, created_at, location, liked_count, isLiked
            FROM comment
            WHERE post_id = ?
            ORDER BY liked_count DESC, created_at DESC
            LIMIT ? OFFSET ?
        `;
            const commentRows = await DB.query2(queryComments, [id, limit, offset]);

            console.log('Database rows:', commentRows);

            if (commentRows.length > 0) {
                // 获取所有的 user_id
                const userIds = commentRows.map(item => item.user_id);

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

                // 处理评论数据
                const comments = commentRows.map(item => ({
                    comment_id: item.comment_id,
                    comment: item.comment,
                    userName: userMap[item.user_id] ? userMap[item.user_id].nickName : '',
                    userImage: userMap[item.user_id] ? userMap[item.user_id].userAvatar : '',
                    day: format(new Date(item.created_at), 'yyyy-MM-dd'), // 格式化日期
                    place: item.location,
                    loveImage: item.isLiked ? "../../static/love2.png" : "../../static/love.png",
                    isLiked: item.isLiked,
                    liked_count: item.liked_count
                }));

                console.log('Processed comments:', comments);

                return comments;
            } else {
                console.log('No items found with the given id.');
                return [];
            }
        } catch (error) {
            console.error('Error in getComment method:', error);
            throw new Error('SQL ERROR');
        }
    },

    async addlike(commentId, isLiked) {
        try {
            console.log('Updating like for comment with ID:', commentId);
            const increment = isLiked ? 1 : -1;
            await DB.query2('UPDATE comment SET liked_count = COALESCE(liked_count, 0) + ?, isLiked = ? WHERE comment_id = ?', [increment, isLiked, commentId]);

            const result = await DB.query2('SELECT liked_count FROM comment WHERE comment_id = ?', [commentId]);
            if (result.length > 0) {
                return { likeCount: result[0].liked_count };
            } else {
                throw new Error('Comment not found');
            }
        } catch (error) {
            console.error('Error in addlike method:', error);
            throw new Error('SQL ERROR');
        }
    }
};
