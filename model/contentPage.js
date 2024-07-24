//nodule/contentPage.js

const DB = require('../db/dbs');

module.exports = {
    async getItemById(id) {
        try {
            const rows = await DB.query2("SELECT post_id, uid AS ContentUid, image_url, title, user_image, username, location, created_at, content FROM post WHERE post_id = ?", [id]);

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
                    loveImage: "../../static/love.png",
                    isLiked: false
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

    async getContentUserInfo(uid){
        try{
            const userinfo = await DB.query2("SELECT userAvatar, nickName FROM userinfo WHERE uid = ?", [uid]);
            console.log('该帖子用户查询结果', userinfo)
            
            if (userinfo.length > 0) {
                const item = userinfo[0];
                return {
                    userAvatar: item.userAvatar,
                    nickName: item.nickName
                }
        }else{
            console.log('No data found with the given id.');
                return null;
        }
    }catch (error) {
        console.error('Error in getContentUserInfo method:', error);
        throw new Error('SQL ERROR');
    }
}
};
