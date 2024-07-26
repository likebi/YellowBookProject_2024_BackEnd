const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/index').jwt;
const contentPageModel = require('../model/contentPage');

router.post('/getContentUserUid', async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    console.log('Authorization Header:', authHeader); // 添加调试信息
  
    if (!authHeader) {
      return res.status(401).send({ code: 401, msg: 'No token provided' });
    }
  
    const token = authHeader.split(' ')[1]; // 提取 token
    const decoded = jwt.verify(token, jwtConfig.jwtSecretKey); // 同步验证 token
    const ContentUserId = req.body.ContentUid;
    console.log('Received data:', req.body); // 输出接收到的请求体内容
    console.log('ContentUserId:', ContentUserId);
    
    // 从数据库获取用户信息
    const ContentUserInfo = await contentPageModel.getContentUserInfo(ContentUserId);
    if (!ContentUserInfo) {
      return res.status(404).send({ code: 404, msg: 'User not found' });
    }
    
    const ContentUserNickName = ContentUserInfo.nickName;
    const ContentUserAvatar = ContentUserInfo.userAvatar;
    const ContentUserIntro = ContentUserInfo.intro_user;

    res.send({
      message: 'User info received',
      userId: ContentUserId,
      nickName: ContentUserNickName,
      userAvatar: ContentUserAvatar,
      intro_user:ContentUserIntro
    });
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).send({ code: 401, msg: 'Failed to authenticate token' });
    }
    next(err);
  }
});

module.exports = router;