var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var mongoose = require('mongoose');
var session = require('express-session');
var MongoStore = require('connect-mongo').MongoStore;
var crypto = require('crypto');

var mongoUrl = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/coffee';
mongoose.connect(mongoUrl);

var indexRouter = require('./routes/index');
var coffeesRouter = require('./routes/coffees');
var usersRouter = require('./routes/users');

var app = express();

// view engine setup
app.engine('ejs', require('ejs-locals'));
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  cookie: { maxAge: 60 * 1000, sameSite: 'lax' },
  proxy: true,
  resave: true,
  saveUninitialized: true,
  store: MongoStore.create({ mongoUrl: mongoUrl })
}));

app.use(function(req, res, next) {
  req.session.counter = (req.session.counter || 0) + 1;
  next();
});
app.use(require('./middlewares/createMenu'));
app.use(require('./middlewares/createUser'));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/coffees', coffeesRouter); 

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error', { title: 'Coffee' });
});

module.exports = app;
