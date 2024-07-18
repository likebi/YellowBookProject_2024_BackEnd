const { default: axios } = require('axios');
var express = require('express');
var router = express.Router();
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
router.get('/login', (req, res, next) => {
  console.log(req.query);
  let appid = 'wx00cbc407a94c975d';
  let secret = 'f993cc04bb61bf51db60e1be5248d7eb';
  let js_code = req.query.code;
  let grant_type = 'authorization_code';

  let queryString = `appid=${appid}&secret=${secret}&js_code=${js_code}&grant_type=${grant_type}`;

  axios.get('https://api.weixin.qq.com/sns/jscode2session?' + queryString)
    .then(
      async response => {
        console.log('请求腾讯API成功', response.data);
        const userInfo = response.data;
        session_key = userInfo.session_key;
        openid = userInfo.openid;
        const token = jwt.sign(userInfo, jwtConfig.jwtSecretKey, {
          expiresIn: jwtConfig.expiresIn,
          algorithm: jwtConfig.algorithmns[0]
        });

        // 保存 token 并返回响应
        res.send({
          code: 200,
          msg: 'ok',
          data: {
            token: `Bearer ${token}`
          }
        });

        try {
          let response1 = await UserLgnModel.find(openid);
          if (response1.length === 0) {
            add_user(); // 调用添加用户函数
          } else {
            update_user_sessionkey_lgntime(); // 调用更新用户信息函数
          }
        } catch (error) {
          console.error('Error:', error);
        }
      },
      err => {
        console.log('请求腾讯API失败', err);
        res.send({
          code: 100,
          msg: '腾讯API请求失败'
        });
      }
    );
});

function add_user() {
  router.post('/userlgn', async (req, res, next) => {
    console.log('/userlgn请求', req.body);
    try {
      let response2 = await UserLgnModel.add(req.body.uid, openid, session_key, req.body.nickName, req.body.lgntime);
      res.send({
        code: 200,
        msg: 'ok',
        data: {
          insertId: response2
        }
      });
    } catch (error) {
      res.send({
        code: 100,
        msg: 'inserted error'
      });
    }
  });
}

function update_user_sessionkey_lgntime() {
  router.post('/userlgn', async (req, res, next) => {
    console.log('/userlgn请求', req.body);
    try {
      let response3 = await UserLgnModel.update_sesionkey_lgntime(session_key, openid);
      res.send({
        code: 200,
        msg: 'ok',
        data: response3
      });
    } catch (error) {
      res.send({
        code: 100,
        msg: 'error'
      });
    }
  });
}

module.exports = router;