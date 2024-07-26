//routes/post
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/index').jwt;
const UserLgnModel = require('../model/userlgn');
const addPostModel = require('../model/addpost');
const fs = require('fs');
const path = require('path');
const moment = require('moment');

// 中间件验证 token
router.use((req, res, next) => {
  const token = req.headers.authorization;
  if (!token) {
    return res.status(401).send({ code: 401, msg: 'No token provided' });
  }

  jwt.verify(token.split(' ')[1], jwtConfig.jwtSecretKey, (err, decoded) => {
    if (err) {
      return res.status(401).send({ code: 401, msg: 'Failed to authenticate token' });
    }
    req.decoded = decoded;
    next();
  });
});

router.post('/userpost', async (req, res, next) => {
  let images = req.body.images;
  let title = req.body.title;
  let location = req.body.location;
  let tag = req.body.tag;
  let content = req.body.content;
  const now = moment();
  const formatted_posttime = now.format('YYYY-MM-DD_HH-mm-ss');
  try {
    const uid = await UserLgnModel.find(req.decoded.openid);
    const imageUrls = await Promise.all(images.map(async (base64Data, index) => {
      if (!base64Data) return null;
      const buffer = Buffer.from(base64Data.replace(/^data:image\/\w+;base64,/, ''), 'base64');
      const fileName = `${uid.uid}_image${index}_${formatted_posttime}.png`;
      const filePath = path.join(__dirname, '../public/uploadPost', fileName);
      const fileUrl = `http://localhost:3000/uploadPost/${fileName}`;
      fs.writeFileSync(filePath, buffer);
      return fileUrl;
    }));

    const [image_url, image_url2, image_url3, image_url4] = imageUrls;

    await addPostModel.insertPost(null, uid.uid, image_url, title, location, tag, content, image_url2, image_url3, image_url4);
    console.log('Post added successfully');
    res.send({ code: 200, msg: 'Post added successfully' });
  } catch (error) {
    console.error('Error adding post:', error);
    res.status(500).send({ code: 500, msg: 'Error adding post' });
  }
});

module.exports = router;
