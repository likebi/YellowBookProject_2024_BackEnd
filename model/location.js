// model/location.js
const DB = require('../db/dbs');

module.exports = {
    async getlocations() { // 修改方法名为 getLocations，保持一致性
        try {
            const rows = await DB.query2("SELECT location_na FROM location");
            
            // 输出处理后的结果到控制台
            if (rows.length > 0) {
                console.log('Processed items:', rows.map(item => ({
                    id: item.location_na
                })));
            }

            return rows.map(item => ({
                id: item.location_na
            }));
            
        } catch (error) {
            console.error('Error in getLocations method:', error);
            throw new Error('SQL ERROR');
        }
    }
};
