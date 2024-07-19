const express = require('express');
const router = express.Router();
const axios = require('axios');
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/index').jwt;
const UserLgnModel = require('../model/userlgn');

let openid = '';
let session_key = '';

/* GET home page. */
router.get('/', function(req, res, next) {
  res.send({
    code: 200,
    msg: 'ok'
  });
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
    if (response1.length === 0) {
      uid = await add_user();
    } else {
      uid = response1.uid;
      await update_user_sessionkey_lgntime();
    }

    res.send({
      code: 200,
      msg: 'ok',
      data: {
        uid : uid
      }
    });
  });
});

router.post('/saveNickname', async (req, res, next) => {
  const { nickname, Uid } = req.body;

  try {
    await UserLgnModel.updateNickname(Uid, nickname);
    res.send({
      code: 200,
      msg: 'Nickname saved successfully'
    });
  } catch (error) {
    console.error('Error saving nickname:', error);
    res.send({
      code: 100,
      msg: 'Failed to save nickname'
    });
  }
});

async function add_user() {
  try {
    let response2 = await UserLgnModel.add(null, openid, session_key, null);
    console.log('User added successfully');
    let finduid = await UserLgnModel.find(openid)
    return finduid;
  } catch (error) {
    console.error('Error adding user:', error);
  }
}

async function update_user_sessionkey_lgntime() {
  try {
    let response3 = await UserLgnModel.update_sesionkey_lgntime(session_key, openid);
    console.log('User session_key, lgntime updated successfully:', response3);
  } catch (error) {
    console.error('Error updating user session_key, nickName and lgntime:', error);
  }
}

module.exports = router;

