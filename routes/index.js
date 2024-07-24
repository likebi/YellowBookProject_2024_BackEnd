const express = require('express');
const router = express.Router();
const axios = require('axios');
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/index').jwt;
const UserLgnModel = require('../model/userlgn');
const fs = require('fs');
const path = require('path');
const Items = require('../model/items');
const Notes = require('../model/notes');
const contentPages = require('../model/contentPage');
const userComment = require('../model/comment');
const comments = require('../model/comment');
const itemfilter = require('../model/itemfilter');
const locationModel = require('../model/location');
const suggest = require('../model/suggestion');
const followModel = require('../model/follow');

let openid = '';
let session_key = '';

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

    // 从数据库获取数据
    let comments;
    try {
      comments = await userComment.getComment(id);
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
  const { postId, userId, comment } = req.body;
  console.log('Received POST /comments with data:', { postId, userId, comment }); // 打印接收到的数据

  try {
    // 获取用户信息
    const user = await comments.find(userId);
    console.log('User object:', user);

    // 调用 addpost 方法并传递用户信息
    await comments.addpost({
      postId,
      userId,
      comment,
      userImage: user.avatar, // 从 getUserById 返回的数据
      userName: user.userName // 从 getUserById 返回的数据
    });

    res.json({ code: 200, msg: 'Comment added successfully' });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ code: 500, msg: 'Error adding comment' });
  }
});

// /login
router.get('/login', async (req, res, next) => {
  let appid = 'wx00cbc407a94c975d';
  let secret = 'f993cc04bb61bf51db60e1be5248d7eb';
  let js_code = req.query.code;
  let grant_type = 'authorization_code';

  let queryString = `appid=${appid}&secret=${secret}&js_code=${js_code}&grant_type=${grant_type}`;

  try {
    const response = await axios.get('https://api.weixin.qq.com/sns/jscode2session?' + queryString);
    console.log('腾讯API请求成功', response.data)
    const userInfo = response.data;
    session_key = userInfo.session_key;
    openid = userInfo.openid;
    const token = jwt.sign(userInfo, jwtConfig.jwtSecretKey, {
      expiresIn: jwtConfig.expiresIn,
      algorithm: jwtConfig.algorithmns[0]
    });

    res.send({
      code: 200,
      msg: 'ok',
      data: {
        token: `Bearer ${token}`
      }
    });
  } catch (error) {
    console.error('Error:', error);
    res.send({
      code: 100,
      msg: '腾讯API请求失败'
    });
  }
});

// 获取用户session和uid
router.post('/getSessionAndUid', async (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).send({ code: 401, msg: 'No token provided' });
  }

  jwt.verify(token.split(' ')[1], jwtConfig.jwtSecretKey, async (err, decoded) => {
    if (err) {
      return res.status(401).send({ code: 401, msg: 'Failed to authenticate token' });
    }

    openid = decoded.openid;
    session_key = decoded.session_key;

    let response1 = await UserLgnModel.find(openid);
    let uid;
    let nickName;
    let userImage;
    if (response1.length === 0) {
      add_user();
      // After adding the user, re-fetch the user information to get the nickName
      const userInfo = await UserLgnModel.find(openid);
      uid = userInfo.uid;
      nickName = await UserLgnModel.findnickName(openid);
      userImage = await UserLgnModel.findUserAvatar(uid);
      UserLgnModel.updateUserAvatar(userImage, uid);

    } else {
      uid = response1.uid;
      nickName = await UserLgnModel.findnickName(openid);
      userImage = await UserLgnModel.findUserAvatar(uid);
      await update_user_sessionkey_lgntime();
    }

    console.log('Returning uid:', uid);
    console.log('Returning nickName:', nickName);
    console.log('Returning UserAvatar:', userImage);

    res.send({
      code: 200,
      msg: 'ok',
      data: {
        uid: uid, // Ensure uid is a string or number type
        nickName: nickName, // Ensure nickName is not undefined
        userImage: userImage
      }
    });
  });
});

router.post('/saveUserInfo', async (req, res, next) => {
  const { nickname, Uid, userImage } = req.body;
  console.log('Received data:', { nickname, Uid, userImage });

  try {
    if (nickname) {
      await UserLgnModel.updateNickname(Uid, nickname);
    }

    if (userImage) {
      // Base64 data processing
      const base64Data = userImage.replace(/^data:image\/\w+;base64,/, '');
      const buffer = Buffer.from(base64Data, 'base64');
      const fileName = `${Uid}_avatar.png`;
      const filePath = path.join(__dirname, '../public/uploads', fileName);
      const fileUrl = `http://localhost:3000/uploads/${fileName}`;

      // Save the image file
      fs.writeFileSync(filePath, buffer);

      // Update the database with the URL path
      let res1 = await UserLgnModel.updateUserAvatar(fileUrl, Uid);
      console.log('UserAvatar result:', res1);
    }

    res.send({
      code: 200,
      msg: 'Nickname and UserAvatar saved successfully'
    });
  } catch (error) {
    console.error('Error saving nickname:', error);
    res.send({
      code: 100,
      msg: 'Failed to save nickname'
    });
  }
});

//主页面 "为您推荐"
router.get('/items', async (req, res) => {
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
    const items = await Items.getItems();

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

//分类页面
router.get('/itemfilter', async (req, res) => {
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
    const tags = req.query.tags ? decodeURIComponent(req.query.tags).split(',') : [];
    const items = await itemfilter.getItemsByTags(tags);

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

//内容页面

router.get('/contentPage/:id', async (req, res) => {
  const id = req.params.id;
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
    const contentData = await contentPages.getItemById(id);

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

//"我的” 页面   笔记
router.get('/notes', async (req, res) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).send({ code: 401, msg: 'No token provided' });
  }

  jwt.verify(token.split(' ')[1], jwtConfig.jwtSecretKey, async (err, decoded) => {
    if (err) {
      return res.status(401).send({ code: 401, msg: 'Failed to authenticate token' });
    }

    openid = decoded.openid;

    // 从数据库获取数据
    let userid = await UserLgnModel.find(openid);
    let uid = userid.uid;
    const items = await Notes.getItems(uid);
    try{res.send({
      code: 200,
      msg: '获取成功',
      data: items
    });
  }catch (error) {
      console.error('Error:', error);
      res.status(500).send({
        code: 500,
        msg: '服务器内部错误'
      });
    }
  }) 
});

//位置搜索页面
router.get('/locations', async (req, res, next) => {
  try {
    const locations = await locationModel.getlocations();
    res.send({
      code: 200,
      msg: 'ok',
      data: locations
    });
  } catch (error) {
    console.error('Error fetching locations:', error);
    res.status(500).send({
      code: 500,
      msg: 'Failed to fetch locations'
    });
  }
});

async function add_user() {
  try {
    await UserLgnModel.add(null, openid, session_key);
    console.log('User added successfully');
    let userInfo = await UserLgnModel.find(openid); // Query user info again after adding
    return userInfo;
  } catch (error) {
    console.error('Error adding user:', error);
  }
}

async function update_user_sessionkey_lgntime() {
  try {
    let response3 = await UserLgnModel.update_sesionkey_lgntime(session_key, openid);
    console.log('User session_key, lgntime updated successfully:', response3);
  } catch (error) {
    console.error('Error updating user session_key and lgntime:', error);
  }
}

//获取推荐
router.get('/suggestion', async (req, res) => {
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
    const items = await suggest.suggest();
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

// 添加或取消关注
router.post('/follow', authenticateToken, async (req, res) => {
  const user_id = req.query.user;
  const follower_id  = req.query.follower;

  // 检查是否尝试关注自己
  if (user_id === follower_id) {
    return res.status(400).send({
      code: 400,
      msg: 'You cannot follow yourself'
    });
  }

  
  try {
    // 检查是否已经关注
    const isFollowing = await followModel.checkFollow(user_id, follower_id);

    if (isFollowing) {
      // 已经关注，则取消关注
      await followModel.removeFollow(user_id, follower_id);
      return res.send({
        code: 200,
        msg: 'Unfollowed successfully'
      });
    } else {
      // 未关注，则添加关注
      await followModel.addFollow(user_id, follower_id);
      return res.send({
        code: 200,
        msg: 'Followed successfully'
      });
    }
  } catch (error) {
    console.error('Error in Follow method:', error);
    res.status(500).send({
      code: 500,
      msg: 'Server error: ' + error.message
    });
  }
});

// 获取关注列表和关注数
router.get('/following', authenticateToken, async (req, res) => {
  const user_id = req.query.user;

  try {
    const following = await followModel.getFollowing(user_id);
    const followingCount = following.length;
    res.send({
      code: 200,
      msg: 'Success',
      data: following,
      followingCount: followingCount
    });
  } catch (error) {
    console.error('Error in get following method:', error);
    res.status(500).send({
      code: 500,
      msg: 'Server error: ' + error.message
    });
  }
});

// 获取粉丝列表和粉丝数
router.get('/followers', authenticateToken, async (req, res) => {
  const user_id = req.query.user;

  try {
    const followers = await followModel.getFollowers(user_id);
    const followersCount = followers.length;
    res.send({
      code: 200,
      msg: 'Success',
      data: followers,
      followersCount: followersCount
    });
  } catch (error) {
    console.error('Error in get followers method:', error);
    res.status(500).send({
      code: 500,
      msg: 'Server error: ' + error.message
    });
  }
});

module.exports = router;