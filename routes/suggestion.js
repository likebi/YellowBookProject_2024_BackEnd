// const express = require('express');
// const router = express.Router();
// const jwt = require('jsonwebtoken');
// const jwtConfig = require('../config/index').jwt;
// const suggest = require('../model/suggestion');

// router.get('/suggestion', async (req, res) => {
//     const authHeader = req.headers['authorization'];
//     if (!authHeader) {
//       return res.status(401).send({
//         code: 401,
//         msg: 'No authorization token was found'
//       });
      
//     }
  
//     const token = authHeader.split(' ')[1];
//     try {
//       jwt.verify(token, jwtConfig.jwtSecretKey);
  
//       // 从数据库获取数据
//       const items = await suggest.suggestion();
  
//       res.send({
//         code: 200,
//         msg: '获取成功',
//         data: items
//       });
//     } catch (error) {
//       console.error('Error:', error);
//       res.status(500).send({
//         code: 500,
//         msg: '服务器内部错误'
//       });
//     }
    
//   });