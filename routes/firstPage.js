const express = require('express');
const router = express.Router();
const axios = require('axios');
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/index').jwt;
const Items = require('../model/items');

router.get('/items', async (req, res) => {
    const authHeader = req.headers['authorization'];
    const userId = req.query.userId; // 从查询参数中获取 userId
    console.log('userId:', userId);
    if (!authHeader) {
        return res.status(401).send({
            code: 401,
            msg: 'No authorization token was found'
        });
    }

    const token = authHeader.split(' ')[1];
    try {
        jwt.verify(token, jwtConfig.jwtSecretKey);

        // 获取分页参数
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 8; // 获取 limit 参数，默认值为 8
        console.log('Page parameter:', page); // Debugging
        console.log('Limit parameter:', limit); // Debugging

        // 从数据库获取数据
        const items = await Items.getItems(page, limit, userId);
        console.log('Fetched items:', items); // Debugging

        res.send({
            code: 200,
            msg: '获取成功',
            data: items
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).send({
            code: 500,
            msg: '服务器内部错误'
        });
    }
});


module.exports = router;
