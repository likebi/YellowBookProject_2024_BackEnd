const DB = require('../db/dbs');
const moment = require('moment');

module.exports = {

    async add(uid, openid, session_key) {
        const nickName = 'Wechat_User';
        const userImage = 'https://bpic.588ku.com/element_origin_min_pic/19/04/09/e3330d623cad123abc8545573a86cc38.jpg';
        const introUser = ''; // 默认空字符串
        const now = moment();
        const formatted = now.format('YYYY-MM-DD HH:mm:ss');
        try {
            let res = await DB.query2("INSERT INTO userinfo (uid, openid, session_key, userAvatar, nickName, intro_user, lgntime) VALUES (?, ?, ?, ?, ?, ?, ?)", [
                uid,
                openid,
                session_key,
                userImage,
                nickName,
                introUser, // 插入 intro_user 字段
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
          return result.length > 0 ? result[0].nickName : [];
        } catch (error) {
          console.error('Error in findnickName method:', error);
          throw new Error('SQL ERROR');
        }
      },

      async findUserAvatar(uid) {
        try {
          console.log('Executing find with uid:', uid);
          let result = await DB.query2("SELECT userAvatar FROM userinfo WHERE uid=?", [uid]);
          console.log('Query result:', result);
          return result.length > 0 ? result[0].userAvatar : [];
        } catch (error) {
          console.error('Error in findUserAvatar method:', error);
          throw new Error('SQL ERROR');
        }
      },


      async findIntroUser(uid) {
        try {
          console.log('Executing find with uid:', uid);
          let result = await DB.query2("SELECT intro_user FROM userinfo WHERE uid=?", [uid]);
          console.log('Query result:', result);
          return result.length > 0 ? result[0].intro_user : [];
        } catch (error) {
          console.error('Error in findIntroUser method:', error);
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

    async updateUserAvatar(userAvatar, uid) {
      try {
        let res = await DB.query2("UPDATE userInfo SET userAvatar=? WHERE uid=?", [userAvatar, uid]);
        console.log('UserAvatar updated successfully:', res);
      } catch (error) {
        console.error('Error in updateUserAvatar method', error);
        throw new Error('SQL ERROR');
      }
    },

    async updateIntroUser(uid, introUser) {
      try {
        let res = await DB.query2("UPDATE userinfo SET intro_user=? WHERE uid=?", [introUser, uid]);
        console.log('IntroUser updated successfully:', res);
      } catch (error) {
        console.error('Error in updateIntroUser method', error);
        throw new Error('SQL ERROR');
      }
    },
};
