const DB = require('../db/dbs');

module.exports ={
    async add(uid, openid, session_key, nickName){
        try{let res = await DB.query2("INSERT INTO userinfo (uid, openid, session_key, nickName) VALUES  (?, ?, ?, ?)", [
            uid,
            openid,
            session_key,
            nickName
            // lgnTime
        ])
    }catch(error){
        throw new Error('SQL ERROR')
    }
    },

    async find(openid) {
        try {
            let result = await DB.query2("SELECT uid FROM userinfo WHERE openid=?", [openid]);
            return result.length > 0 ? result[0] : [];
        }catch(error){
            throw new Error('SQL ERROR');
        }
    },

    async update(uid, session_key) {
        try{
            let response =  await DB.query2("UPDATE userinfo SET session_key=? where uid=?",[session_key,uid]);
        }
        catch(error){
            throw new Error('SQL ERROR')
        }
    }
}