const DB = require('../db/dbs');
const moment = require('moment');

module.exports = {
    async insertPost(post_id, uid, image_url, title, location, tags, content, image_url2, image_url3, image_url4) {
        const now = moment();
        const format_posttime = now.format('YYYY-MM-DD HH:mm:ss');
        
        try {
            // 等待查询结果
            const userInfoResults = await DB.query2("SELECT userAvatar, nickName FROM userinfo WHERE uid = ?", [uid]);
            const userInfo = userInfoResults[0]; // 假设结果是一个数组，取第一个元素
            
            const userImage = userInfo ? userInfo.userAvatar : null;
            const userName = userInfo ? userInfo.nickName : null;
            
            console.log('获取的用户头像:', userImage);
            console.log('获取的用户昵称:', userName);
            
            let post_result = await DB.query2("INSERT INTO post (post_id, uid, image_url, title, location, tags, created_at, content, user_image, username, image_url2, image_url3, image_url4) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", [
                post_id,
                uid,
                image_url,
                title,
                location,
                tags,
                format_posttime,
                content,
                userImage,
                userName,
                image_url2,
                image_url3,
                image_url4,
            ]);
            
            console.log('Insert result:', post_result);
        } catch (error) {
            console.error('Error in insertPost method:', error);
            throw new Error('SQL ERROR');
        }
    },

    async updateNickname(uid, nickname) {
        try {
          let result = await DB.query2("UPDATE post SET username=? WHERE uid=?", [nickname, uid]);
          console.log('Nickname updated successfully:', result);
        } catch (error) {
          console.error('Error in updateNickname method:', error);
          throw new Error('SQL ERROR');
        }
    },

    async updateUserAvatar(userAvatar, uid) {
        try {
          let res = await DB.query2("UPDATE post SET user_image=? WHERE uid=?", [userAvatar, uid]);
          console.log('UserAvatar updated successfully:', res);
        } catch (error) {
          console.error('Error in updateUserAvatar method', error);
          throw new Error('SQL ERROR');
        }
    },
}
