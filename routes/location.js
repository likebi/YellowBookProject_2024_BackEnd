// routes/location.js
const express = require('express');
const router = express.Router();
const UserLgnModel = require('../model/userlgn');

// 获取地点列表
router.get('/locations', async (req, res) => {
  try {
    const locations = await UserLgnModel.getLocations(); // 这里的 `getLocations` 是一个示例函数，你需要在 model 中实现
    res.send({
      code: 200,
      msg: 'Locations fetched successfully',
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

module.exports = router;
