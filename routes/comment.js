const express = require('express');
const router = express.Router();
const axios = require('axios');
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/index').jwt;
const userComment = require('../model/comment');
const comments = require('../model/comment');

router.get('/getcomments/:id', async (req, res) => {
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
        console.log('Token verified successfully'); // 新增调试信息
        console.log('Received request for comments with ID:', req.params.id); // 新增调试信息
        const id = req.params.id;
        const uid = req.params.Uid;
        const offset = parseInt(req.query.offset) || 0; // 获取 offset 参数
        const limit = parseInt(req.query.limit) || 10; // 获取 limit 参数

        // 从数据库获取数据
        let comments;
        try {
            comments = await userComment.getComment(id, offset, limit);
            console.log('Comments fetched from database:', comments); // 新增调试信息
        } catch (dbError) {
            console.error('Error fetching comments from database:', dbError);
            return res.status(500).send({
                code: 500,
                msg: '服务器内部错误'
            });
        }

        res.setHeader('Cache-Control', 'no-cache');
        res.send({
            code: 200,
            msg: '获取成功',
            data: comments
        });
    } catch (jwtError) {
        console.error('JWT verification failed:', jwtError);
        res.status(401).send({
            code: 401,
            msg: 'Invalid token'
        });
    }
});



// 评论
router.post('/comments', async (req, res, next) => {
    const { postId, userId, comment, location } = req.body;
    console.log('Received POST /comments with data:', { postId, userId, comment, location }); // 打印接收到的数据

    try {
        // 获取用户信息
        const user = await comments.find(userId);
        console.log('User object:', user);

        // 调用 addpost 方法并传递用户信息
        await comments.addpost({
            postId,
            userId,
            comment,
            location,
            userImage: user.avatar, // 从 getUserById 返回的数据
            userName: user.userName // 从 getUserById 返回的数据
        });

        res.json({ code: 200, msg: 'Comment added successfully' });
    } catch (error) {
        console.error('Error adding comment:', error);
        res.status(500).json({ code: 500, msg: 'Error adding comment' });
    }
});

// 点赞
router.post('/like/:id', async (req, res, next) => {
    const commentId = req.params.id;
    const isLiked = req.body.isLiked;
    console.log('isLiked:', isLiked);

    try {
        // 调用 addlike 方法来处理点赞或取消点赞
        await comments.addlike(commentId, isLiked);

        res.send({
            code: 200,
            msg: '操作成功',
            data: {
                // 可返回更新后的点赞数或其他信息
            }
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
    const { isLiked } = req.body;

    try {
        const decoded = jwt.verify(token, jwtConfig.jwtSecretKey);
        const userId = decoded.id; // 假设 token 中包含 user 的 ID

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