module.exports = {
    jwt: {
        jwtSecretKey: '123456',
        expiresIn: '5h',
        algorithmns: ['HS256']
    },

    db: {
        host: '192.168.157.29',
        user: 'user',
        password: '1234',
        database: 'yellowbook',
        charset: 'utf8mb4',
    }
}