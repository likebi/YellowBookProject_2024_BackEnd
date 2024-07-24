const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/index').jwt;
const SearchModel = require('../model/search');

router.get('/search', async (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).send({ code: 401, msg: 'No token provided' });
  }

  jwt.verify(token.split(' ')[1], jwtConfig.jwtSecretKey, async (err, decoded) => {
    if (err) {
      return res.status(401).send({ code: 401, msg: 'Failed to authenticate token' });
    }

    const query = req.query.query;

    try {
      const results = await SearchModel.search(query);
      res.send({
        code: 200,
        data: results
      });
    } catch (error) {
      console.error('Error during search:', error);
      res.status(500).send({
        code: 500,
        msg: 'Error during search'
      });
    }
  });
});

module.exports = router;
