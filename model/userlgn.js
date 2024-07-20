const DB = require('../db/dbs');
const moment = require('moment');

module.exports = {

    async add(uid, openid, session_key) {
        const nickName = 'Wechat_User'
        const now = moment();
        const formatted = now.format('YYYY-MM-DD HH:mm:ss');
        try {
            let res = await DB.query2("INSERT INTO userinfo (uid, openid, session_key, nickName, lgntime) VALUES (?, ?, ?, ?, ?)", [
                uid,
                openid,
                session_key,
                nickName,
                formatted,
            ]);
        } catch (error) {
            console.error('Error in add method:', error);
            throw new Error('SQL ERROR');
        }
    },

    async find(openid) {
        try {
          console.log('Executing find with openid:', openid);
          let result = await DB.query2("SELECT uid FROM userinfo WHERE openid=?", [openid]);
          console.log('Query result:', result);
          return result.length > 0 ? result[0] : [];
        } catch (error) {
          console.error('Error in find method:', error);
          throw new Error('SQL ERROR');
        }
      },

      async findnickName(openid) {
        try {
          console.log('Executing find with openid:', openid);
          let result = await DB.query2("SELECT nickName FROM userinfo WHERE openid=?", [openid]);
          console.log('Query result:', result);
          return result.length > 0 ? result[0].nickName : 'Wechat_User'; // 确保返回值不是undefined
        } catch (error) {
          console.error('Error in findnickName method:', error);
          throw new Error('SQL ERROR');
        }
      },
    

    async update_sesionkey_lgntime(session_key, openid) {
        const now = moment();
        const formatted_lgntime = now.format('YYYY-MM-DD HH:mm:ss');
        try {
            let result1 = await DB.query2("UPDATE userinfo set session_key=?, lgntime=? where openid=?", [
                session_key,
                formatted_lgntime,
                openid
            ]);
        } catch (error) {
            console.error('Error in update_sesionkey_lgntime method:', error);
            throw new Error('SQL ERROR');
        }
    },

    async updateNickname(uid, nickname) {
        try {
          let result = await DB.query2("UPDATE userinfo SET nickName=? WHERE uid=?", [nickname, uid]);
          console.log('Nickname updated successfully:', result);
        } catch (error) {
          console.error('Error in updateNickname method:', error);
          throw new Error('SQL ERROR');
        }
    },

    async insertPost(post_id, uid, image_url, title, location, tags, content) {
      const now = moment();
      const format_posttime = now.format('YYYY-MM-DD HH:mm:ss');
      try {
          let post_result = await DB.query2("INSERT INTO post (post_id, uid, image_url, title, location, tags, created_at, content) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", [
              post_id,
              uid,
              image_url,
              title,
              location,
              tags,
              format_posttime,
              content
          ]);
          console.log('Insert result:', post_result);
      } catch (error) {
          console.error('Error in insertPost method:', error);
          throw new Error('SQL ERROR');
      }
  }  
};
