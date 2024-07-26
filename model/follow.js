const DB = require('../db/dbs');

module.exports = {
  async toggleFollow(uid, contentUid, is_following) {
    try {
      let existingFollow = await DB.query2(`SELECT * FROM follow WHERE user_id = ? AND follower_id = ?`, [uid, contentUid]);

      if (existingFollow.length > 0) {
        await DB.query2(`UPDATE follow SET is_following = ? WHERE user_id = ? AND follower_id = ?`, [
          is_following,
          uid,
          contentUid
        ]);
      } else {
        await DB.query2(`INSERT INTO follow (follower_id, user_id, is_following) VALUES (?, ?, ?)`, [
          contentUid,
          uid,
          is_following
        ]);
      }
    } catch (error) {
      console.error('Error in toggleFollow method:', error);
      throw new Error('SQL ERROR');
    }
  },

  async getFollowStatus(uid, contentUid) {
    try {
      let result = await DB.query2(`SELECT is_following FROM follow WHERE user_id = ? AND follower_id = ?`, [uid, contentUid]);
      return result.length > 0 ? result[0].is_following : 0;
    } catch (error) {
      console.error('Error in getFollowStatus method:', error);
      throw new Error('SQL ERROR');
    }
  },

  async getFollowNum(uid) {
    try {
      let result = await DB.query2('SELECT COUNT(*) as follow_num FROM follow WHERE user_id = ? AND is_following = 1', [uid]);
      return { follow_num: result.length > 0 ? result[0].follow_num : 0 };
    } catch (error) {
      console.error('Error in getFollowNum method:', error);
      throw new Error('SQL ERROR');
    }
  },

  async getFansNum(uid) {
    try {
      let result = await DB.query2('SELECT COUNT(*) as fans_num FROM follow WHERE follower_id = ? AND is_following = 1', [uid]);
      return { fans_num: result.length > 0 ? result[0].fans_num : 0 };
    } catch (error) {
      console.error('Error in getFansNum method:', error);
      throw new Error('SQL ERROR');
    }
  },

  async getFollowedList(userId) {
    try {
      let result = await DB.query2(`
        SELECT u.Uid, u.userAvatar, u.nickName 
        FROM follow f 
        JOIN userinfo u ON f.follower_id = u.Uid 
        WHERE f.user_id = ? AND f.is_following = 1
      `, [userId]);
      return result;
    } catch (error) {
      console.error('Error in getFollowedList method:', error);
      throw new Error('SQL ERROR');
    }
  },

  async getFansList(userId) {
    try {
      let result = await DB.query2(`
        SELECT u.Uid, u.userAvatar, u.nickName
        FROM follow f
        JOIN userinfo u ON f.user_id = u.Uid
        WHERE f.follower_id = ? AND f.is_following = 1
      `, [userId]);
      return result;
    } catch (error) {
      console.error('Error in getFansList method:', error);
      throw new Error('SQL ERROR');
    }
  }
};

