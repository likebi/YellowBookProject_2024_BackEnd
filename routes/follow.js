const express = require('express');
const router = express.Router();
const followModel = require('../model/follow'); 
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/index').jwt;

router.post('/toggle', async (req, res) => {
  const { uid, contentUid, is_following } = req.body;

  if (typeof uid === 'undefined' || typeof contentUid === 'undefined' || typeof is_following === 'undefined') {
    return res.status(400).json({ code: 400, msg: '参数错误' });
  }

  try {
    await followModel.toggleFollow(uid, contentUid, is_following);
    res.json({ code: 200, msg: '操作成功' });
  } catch (error) {
    console.error('Error in toggle follow route:', error);
    res.status(500).json({ code: 500, msg: '服务器错误' });
  }
});

router.get('/status', async (req, res) => {
  const { uid, contentUid } = req.query;
  if (uid == null || contentUid == null) {
    return res.status(400).json({ code: 400, msg: '缺少必要的参数' });
  }

  try {
    let is_following = await followModel.getFollowStatus(uid, contentUid);
    res.status(200).json({ code: 200, is_following: is_following });
  } catch (error) {
    console.error('Error in /follow/status:', error);
    res.status(500).json({ code: 500, msg: '服务器内部错误' });
  }
});

router.get('/getFollowNum/:userId', async (req, res) => {
  const userId = req.params.userId;

  try {
    let follow_num = await followModel.getFollowNum(userId);
    res.status(200).json({ code: 200, data: follow_num });
  } catch (error) {
    console.error('Error in /follow/getFollowNum/:userId:', error);
    res.status(500).json({ code: 500, msg: '数据库查询失败' });
  }
});

router.get('/getFansNum/:userId', async (req, res) => {
  const userId = req.params.userId;

  try {
    let fans_num = await followModel.getFansNum(userId);
    res.status(200).json({ code: 200, data: fans_num });
  } catch (error) {
    console.error('Error in /follow/getFansNum/:userId:', error);
    res.status(500).json({ code: 500, msg: '数据库查询失败' });
  }
});

router.get('/getFollowList/:userId', async (req, res) => {
  const userId = req.params.userId;

  try {
    let followList = await followModel.getFollowedList(userId);
    res.status(200).json({ code: 200, data: followList });
  } catch (error) {
    console.error('Error in /follow/getFollowList/:userId:', error);
    res.status(500).json({ code: 500, msg: '数据库查询失败' });
  }

  router.get('/getFansList/:userId', async (req, res) => {
    const userId = req.params.userId;
  
    try {
      let fansList = await followModel.getFansList(userId);
      res.status(200).json({ code: 200, data: fansList });
    } catch (error) {
      console.error('Error in /follow/getFansList/:userId:', error);
      res.status(500).json({ code: 500, msg: '数据库查询失败' });
    }
  });
});

module.exports = router;
