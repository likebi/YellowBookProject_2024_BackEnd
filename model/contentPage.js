//nodule/contentPage.js

const DB = require('../db/dbs');

module.exports = {
    async getItemById(id) {
        try {
            const rows = await DB.query2("SELECT post_id, uid AS ContentUid, liked_count ,isLiked, image_url, title, user_image, username, location, created_at, content FROM post WHERE post_id = ?", [id]);

            // 输出查询结果到控制台
            console.log('Database rows:', rows);

            if (rows.length > 0) {
                const item = rows[0];
                // 输出处理后的结果到控制台
                console.log('Processed item:', {
                    id: item.post_id,
                    ContentUid: item.ContentUid,
                    image_url: item.image_url,
                    userImage: item.user_image,
                    userName: item.username,
                    title_post: item.title,
                    text_post: item.content,
                    content_date: item.created_at,
                    position_content: item.location,
                    liked_count: item.liked_count,
                    loveImage: "../../static/love.png",
                    isLiked: false
                });

                return {
                    id: item.post_id,
                    ContentUid: item.ContentUid,
                    userImage: item.user_image,
                    image_url: item.image_url,
                    userName: item.username,
                    title_post: item.title,
                    text_post: item.content,
                    content_date: item.created_at,
                    position_content: item.location,
                    liked_count: item.liked_count,
                    loveImage: item.isLiked ? "../../static/love2.png" : "../../static/love.png",
                    isLiked: item.isLiked
                };
            } else {
                console.log('No items found with the given id.');
                return null;
            }
        } catch (error) {
            console.error('Error in getItemById method:', error);
            throw new Error('SQL ERROR');
        }
    },

    async getContentUserInfo(uid) {
        try {
            const userinfo = await DB.query2("SELECT userAvatar, nickName, intro_user FROM userinfo WHERE uid = ?", [uid]);
            console.log('该帖子用户查询结果', userinfo)

            if (userinfo.length > 0) {
                const item = userinfo[0];
                return {
                    userAvatar: item.userAvatar,
                    nickName: item.nickName,
                    intro_user: item.intro_user
                }
            } else {
                console.log('No data found with the given id.');
                return null;
            }
        } catch (error) {
            console.error('Error in getContentUserInfo method:', error);
            throw new Error('SQL ERROR');
        }
    },
    async likePost(postId, isLiked) {
        try {
            console.log('Updating like for post with ID:', postId);
            const increment = isLiked ? 1 : -1;
            console.log('isLiked:', increment);
            await DB.query2('UPDATE post SET liked_count = COALESCE(liked_count, 0) + ? WHERE post_id = ?', [increment, postId]);
            await DB.query2('UPDATE post SET isLiked = ? WHERE post_id = ?', [isLiked, postId]);


            // 获取最新的点赞数
            const result = await DB.query2('SELECT liked_count FROM post WHERE post_id = ?', [postId]);
            if (result.length > 0) {
                return { likeCount: result[0].liked_count };
            } else {
                throw new Error('Post not found');
            }
        } catch (error) {
            console.error('Error in likePost method:', error);
            throw new Error('SQL ERROR');
        }
    }
};



