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

let openid = '';
let session_key = '';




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

module.exports = router;