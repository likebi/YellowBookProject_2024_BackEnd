const DB = require('../db/dbs');

module.exports = {
    async suggest() {
        try {
            const rows = await DB.query2("SELECT suggest_id, title, image_url FROM suggestion LIMIT 9");
            return rows.map(item => ({
                id: item.suggest_id,
                itemImage: item.image_url,
                title: item.title,
            }));
        } catch (error) {
            console.error('Error in suggestion method:', error);
            throw new Error('SQL ERROR');
        }
    }
};
