const DB = require('../db/dbs');

module.exports = {
  async checkFollow(user_id, follower_id) {
    try {
      const [follow] = await DB.query2('SELECT * FROM followers WHERE user_id = ? AND follower_id = ?', [user_id, follower_id]);
      return follow;
    } catch (error) {
      throw new Error('SQL ERROR: ' + error.message);
    }
  },

  async addFollow(user_id, follower_id) {
    try {
      await DB.query2('INSERT INTO followers (user_id, follower_id) VALUES (?, ?)', [user_id, follower_id]);
    } catch (error) {
      throw new Error('SQL ERROR: ' + error.message);
    }
  },

  async removeFollow(user_id, follower_id) {
    try {
      await DB.query2('DELETE FROM followers WHERE user_id = ? AND follower_id = ?', [user_id, follower_id]);
    } catch (error) {
      throw new Error('SQL ERROR: ' + error.message);
    }
  },

  async getFollowing(user_id) {
    try {
      const rows = await DB.query2(`
        SELECT u.uid, u.nickName, u.userAvatar
        FROM followers f
        JOIN userinfo u ON f.follower_id = u.uid
        WHERE f.user_id = ?
      `, [user_id]);
      return rows;
    } catch (error) {
      throw new Error('SQL ERROR: ' + error.message);
    }
  },

  async getFollowers(user_id) {
    try {
      const rows = await DB.query2(`
        SELECT u.uid, u.nickName, u.userAvatar
        FROM followers f
        JOIN userinfo u ON f.user_id = u.uid
        WHERE f.follower_id = ?
      `, [user_id]);
      return rows;
    } catch (error) {
      throw new Error('SQL ERROR: ' + error.message);
    }
  }
};