const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/index').jwt;
const contentPages = require('../model/contentPage');

router.post(`/contentPage/:id`, async (req, res) => {
    const id = req.params.id;
    const userId = req.body.userId; // 从请求体中获取 userId
    console.log('id:', id);
    console.log('userId:', userId);
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
        return res.status(401).send({
            code: 401,
            msg: 'No authorization token was found'
        });
    }

    const token = authHeader.split(' ')[1];
    try {
        jwt.verify(token, jwtConfig.jwtSecretKey);

        // 从数据库获取数据
        const contentData = await contentPages.getItemById(id, userId);

        if (!contentData) {
            return res.status(404).send({
                code: 404,
                msg: 'Not Found'
            });
        }

        res.send({
            code: 200,
            msg: '获取成功',
            data: contentData
        });
    } catch (error) {
        console.error('Error:', error);
        res.status(500).send({
            code: 500,
            msg: '服务器内部错误'
        });
    }
});


router.post('/contentpage/like/:postId', async (req, res) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) {
        return res.status(401).send({
            code: 401,
            msg: 'No authorization token was found'
        });
    }

    const token = authHeader.split(' ')[1];
    const postId = req.params.postId;
    const { isLiked, userId } = req.body;

    try {
        jwt.verify(token, jwtConfig.jwtSecretKey);

        // 更新点赞状态
        const result = await contentPages.likePost(userId, postId, isLiked);

        res.send({
            code: 200,
            msg: '点赞成功',
            data: result,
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
