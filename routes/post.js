//routes/post

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/index').jwt;
const UserLgnModel = require('../model/userlgn');
const addPostModel =require('../model/addpost')
let uid = ''

router.post('/userpost', async (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).send({ code: 401, msg: 'No token provided' });
  }

  jwt.verify(token.split(' ')[1], jwtConfig.jwtSecretKey, async (err, decoded) => {
    if (err) {
      return res.status(401).send({ code: 401, msg: 'Failed to authenticate token' });
    }

    uid = await UserLgnModel.find(decoded.openid);
    let images = req.body.images;
    let title = req.body.title;
    let location = req.body.location;
    let tag = req.body.tag;
    let content = req.body.content;

    const image_url_str = images.join(',');

    try {
      await addPostModel.insertPost(null, uid.uid, image_url_str, title, location, tag, content); // 确保传递的是 uid.uid
      console.log('Post added successfully');
      res.send({
        code: 200,
        msg: 'Post added successfully'
      });
    } catch (error) {
      console.error('Error adding post:', error);
      res.status(500).send({
        code: 500,
        msg: 'Error adding post'
      });
    }

  });
});
  
module.exports = router;