const mysql = require('mysql');
const { db: dbConfig } = require('../config/index');

module.exports = {
    query: function (sql, params, callback) {
        const pool = mysql.createPool({
            host: dbConfig.host,
            user: dbConfig.user,
            password: dbConfig.password,
            database: dbConfig.database,
            charset: dbConfig.charset,
            acquireTimeout: 15000,
            connectionLimit: 100,
            waitForConnections: true,
            queueLimit: 0
        });

        pool.getConnection((err, conn) => {
            if (err) {
                return callback(err);
            }

            conn.query(sql, params, (queryErr, result) => {
                conn.release();

                if (queryErr) {
                    return callback(queryErr);
                }

                pool.end((endErr) => {
                    if (endErr) {
                        console.error('关闭连接池时出错:', endErr);
                    }
                });

                callback(null, result);
            });
        });
    },
    query2: function (sql, params) {
        return new Promise((resolve, reject) => {
            const pool = mysql.createPool({
                host: dbConfig.host,
                user: dbConfig.user,
                password: dbConfig.password,
                database: dbConfig.database,
                charset: dbConfig.charset,
                acquireTimeout: 15000,
                connectionLimit: 100,
                waitForConnections: true,
                queueLimit: 0
            });

            pool.getConnection((err, conn) => {
                if (err) {
                    return reject(err);
                }

                conn.query(sql, params, (queryErr, result) => {
                    conn.release();

                    if (queryErr) {
                        return reject(queryErr);
                    }

                    pool.end((endErr) => {
                        if (endErr) {
                            console.error('关闭连接池时出错:', endErr);
                        }
                    });

                    resolve(result);
                });
            });
        });
    }
};


