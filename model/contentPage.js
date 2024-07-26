//nodule/contentPage.js

const DB = require('../db/dbs');

module.exports = {
    async getItemById(id, userId) {
        try {
            console.log(id);
            const rows = await DB.query2(
                "SELECT post_id, uid AS contentUid, liked_count, image_url, image_url2, image_url3 ,image_url4 ,title, user_image, username, location, created_at, content FROM post WHERE post_id = ?",
                [id]
            );

            // 获取 isLiked 状态
            const likeRows = await DB.query2(
                "SELECT isLiked FROM user_like WHERE user_id = ? AND post_id = ?",
                [userId, id]
            );

            const isLiked = likeRows.length > 0 ? likeRows[0].isLiked : false;

            if (rows.length > 0) {
                const item = rows[0];
                // // 输出处理后的结果到控制台
                // console.log('Processed item:', {
                //     id: item.post_id,
                //     ContentUid: item.contentUid, // 使用 contentUid
                //     image_url: item.image_url,
                //     userImage: item.user_image,
                //     userName: item.username,
                //     title_post: item.title,
                //     text_post: item.content,
                //     content_date: item.created_at,
                //     position_content: item.location,
                //     liked_count: item.liked_count,
                //     loveImage: "../../static/love.png",
                //     isLiked: isLiked
                // });

                return {
                    id: item.post_id,
                    ContentUid: item.contentUid, // 使用 contentUid
                    userImage: item.user_image,
                    image_url: item.image_url,
                    image_url2: item.image_url2,
                    image_url3: item.image_url3,
                    image_url4: item.image_url4,
                    userName: item.username,
                    title_post: item.title,
                    text_post: item.content,
                    content_date: item.created_at,
                    position_content: item.location,
                    liked_count: item.liked_count,
                    loveImage: isLiked ? "../../static/love2.png" : "../../static/love.png",
                    isLiked: isLiked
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
    async likePost(userId, postId, isLiked) {
        try {
            console.log('Updating like for post with ID:', postId);

            // 检查是否已有记录
            const existingLike = await DB.query2('SELECT isLiked FROM user_like WHERE user_id = ? AND post_id = ?', [userId, postId]);

            if (existingLike.length > 0) {
                // 更新现有记录
                await DB.query2('UPDATE user_like SET isLiked = ? WHERE user_id = ? AND post_id = ?', [isLiked, userId, postId]);
            } else {
                // 插入新记录
                await DB.query2('INSERT INTO user_like (user_id, post_id, isLiked) VALUES (?, ?, ?)', [userId, postId, isLiked]);
            }

            // 更新 post 表中的 liked_count
            const increment = isLiked ? 1 : -1;
            await DB.query2('UPDATE post SET liked_count = COALESCE(liked_count, 0) + ? WHERE post_id = ?', [increment, postId]);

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



