var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var postRouter = require("./routes/post")
var notesRouter = require("./routes/notes")
var firstPages = require("./routes/firstPage")
var comments = require("./routes/comment")
var contentPages = require("./routes/contentPage")



const expressJWT = require('express-jwt')
const jwtConfig = require('../group-backend/config/index').jwt;

const axios = require('axios');

const locationsRouter = require('./routes/location');

const searchRouter = require('./routes/search');



var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

//自定义 Token验证 （中间件）
app.use(expressJWT({
  secret: jwtConfig.jwtSecretKey
}).unless({
  path: ['/login', '/userlgn', '/saveNickname']
}))

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/post', postRouter);
app.use('/notes', notesRouter)
app.use('/comment', comments)
app.use('/firstPages', firstPages)
app.use('/contentPage', contentPages)



//搜索页面
app.use('/api', searchRouter);
// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  // res.locals.message = err.message;
  // res.locals.error = req.app.get('env') === 'development' ? err : {};

  // // render the error page
  // res.status(err.status || 500);
  // res.render('error');
  res.send({
    code: err.status || 500,
    msg: err.message
  })
});

module.exports = app;