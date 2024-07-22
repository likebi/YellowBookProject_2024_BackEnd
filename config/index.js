module.exports = {
    jwt: {
        jwtSecretKey: '123456',
        expiresIn: '5h',
        algorithmns: ['HS256']
    },

    db: {
        host: 'localhost',
        user: 'root',
        password: '123456',
        database: 'yellowbook',
        charset: 'utf8mb4',
    }
}