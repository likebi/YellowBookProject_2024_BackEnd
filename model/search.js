// model/search.js
const DB = require('../db/dbs');

module.exports = {
    async search(query) {
        try {
            // 构建 SQL 查询语句
            const sql = 'SELECT * FROM post WHERE username LIKE ? OR title LIKE ? OR content LIKE ? OR tags LIKE ? OR location LIKE ?';
            const values = [`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`];

            // 查询数据库
            const rows = await DB.query2(sql, values);

            // 打印查询结果
            // console.log('Database query results:', rows);

            // 处理查询结果
            const result = rows.map(item => ({
                username: item.username,
                id: item.post_id,
                itemImage: item.image_url,
                intro: item.title,
                userImage: item.user_image,
                text: item.username,
                location: item.location
            }));

            // 打印处理后的结果
            // console.log('Processed search results:', result);

            return result;
        } catch (error) {
            console.error('Error in search method:', error);
            throw new Error('SQL ERROR');
        }
    }
};
