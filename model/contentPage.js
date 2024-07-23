const DB = require('../db/dbs');

module.exports = {
    async getItemById(id) {
        try {
            const rows = await DB.query2("SELECT post_id, image_url, image_url2, image_url3, image_url4, title, user_image, username, location, created_at, content FROM post WHERE post_id = ?", [id]);

            if (rows.length > 0) {
                const item = rows[0];
                return {
                    id: item.post_id,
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

};
