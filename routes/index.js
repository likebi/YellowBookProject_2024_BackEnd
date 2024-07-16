const { default: axios } = require('axios');
var express = require('express');
var router = express.Router();
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/index').jwt;

/* GET home page. */
router.get('/', function(req, res, next) {
  res.send({
    code: 200,
    msg: 'ok'
  })
});

// /login
router.get('/login', (req, res, next) => {

  console.log(req.query);
  let appid = 'wx00cbc407a94c975d';
  let secret = 'f993cc04bb61bf51db60e1be5248d7eb'
  let js_code = req.query.code;
  let grant_type = 'authorization_code';
  
  let queryString = `appid=${appid}&secret=${secret}&js_code=${js_code}&grant_type=${grant_type}`

  axios.get('https://api.weixin.qq.com/sns/jscode2session?' + queryString)
   .then(
    response => {
      console.log('请求腾讯API成功', response.data);
      const userInfo = response.data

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
    })

    },
    err => {
      console.log('请求腾讯API失败', err);
    }
   )

})

module.exports = router;
