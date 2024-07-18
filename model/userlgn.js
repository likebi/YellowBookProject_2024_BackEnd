const DB = require('../db/dbs');
const moment = require('moment')

module.exports ={

    
    async add(uid, openid, session_key, nickName){
        const now = moment();
        const formatted = now.format('YYYY-MM-DD HH:mm:ss');
        try{let res = await DB.query2("INSERT INTO userinfo (uid, openid, session_key, nickName, lgntime) VALUES  (?, ?, ?, ?, ?)", [
            uid,
            openid,
            session_key,
            nickName,
            formatted,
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
    },

   
}