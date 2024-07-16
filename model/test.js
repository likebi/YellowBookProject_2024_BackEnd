
const DB = require('../db/dbs');

module.exports ={
    add(uname, upasswd){
        DB.query2("INSERT INTO t_user (uname, upasswd) VALUEs(? ?)", [
            uname,
            upasswd
        ]).then(
            res => {
                console.log('新增成果', res)
            },
            err => {
                console.log('新增失败', err)
            }
        )
    }
}