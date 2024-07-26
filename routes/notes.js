// routes/notes.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/index').jwt;
const Notes = require('../model/notes');

// "我的” 页面 笔记
router.get('/notes/:id', async (req, res) => {
    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).send({ code: 401, msg: 'No token provided' });
    }

    // 提取 token 部分
    const tokenWithoutBearer = token.split(' ')[1];

    jwt.verify(tokenWithoutBearer, jwtConfig.jwtSecretKey, async (err, decoded) => {
        if (err) {
            return res.status(401).send({ code: 401, msg: 'Failed to authenticate token' });
        }

        try {
            const Uid = req.params.id;
            console.log('Received Uid:', Uid); // 调试输出
            const items = await Notes.getItems(Uid);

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
});



// "我的” 页面 笔记
router.get('/countlike/:id', async (req, res) => {
    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).send({ code: 401, msg: 'No token provided' });
    }

    // 提取 token 部分
    const tokenWithoutBearer = token.split(' ')[1];

    jwt.verify(tokenWithoutBearer, jwtConfig.jwtSecretKey, async (err, decoded) => {
        if (err) {
            return res.status(401).send({ code: 401, msg: 'Failed to authenticate token' });
        }

        try {
            const Uid = req.params.id;
            console.log('Received Uid:', Uid); // 调试输出
            const items = await Notes.countLikes(Uid);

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
});
// 删除笔记的路由
router.delete('/delete/:id', async (req, res) => {
    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).send({ code: 401, msg: 'No token provided' });
    }

    // 提取 token 部分
    const tokenWithoutBearer = token.split(' ')[1];


    jwt.verify(tokenWithoutBearer, jwtConfig.jwtSecretKey, async (err, decoded) => {
        if (err) {
            return res.status(401).send({ code: 401, msg: 'Failed to authenticate token' });
        }

        const postId = req.params.id; // 获取请求参数中的笔记 ID

        try {
            const result = await Notes.deletePost(postId);
            if (result.success) {
                res.status(200).send({ code: 200, msg: '删除成功' });
            } else {
                res.status(404).send({ code: 404, msg: '未找到对应的笔记' });
            }
        } catch (error) {
            res.status(500).send({ code: 500, msg: '删除失败', error: error.message });
        }
    });
});

router.get('/like/:id', async (req, res) => {
    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).send({ code: 401, msg: 'No token provided' });
    }

    // 提取 token 部分
    const tokenWithoutBearer = token.split(' ')[1];

    jwt.verify(tokenWithoutBearer, jwtConfig.jwtSecretKey, async (err, decoded) => {
        if (err) {
            return res.status(401).send({ code: 401, msg: 'Failed to authenticate token' });
        }

        try {
            // 从数据库获取数据
            const Uid = req.params.id;
            console.log('Received Uid:', Uid); // 调试输出
            const items2 = await Notes.getItemslike(Uid);

            res.send({
                code: 200,
                msg: '获取成功',
                data: items2 // 修正为 items2
            });
        } catch (error) {
            console.error('Error:', error);
            res.status(500).send({
                code: 500,
                msg: '服务器内部错误'
            });
        }
    });
});

module.exports = router;
