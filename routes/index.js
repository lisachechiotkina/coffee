var express = require('express');
var router = express.Router();
var User = require('../models/user').User;

/* GET home page. */
router.get('/', function(req, res, next) {
  req.session.greeting = 'Hi!!!';
  res.render('index', { title: 'Кофе', counter: req.session.counter });
});

router.get('/logreg', function(req, res, next) {
  res.render('logreg', { title: 'Вход', error: null });
});

router.post('/logreg', async function(req, res, next) {
  var username = req.body.username;
  var password = req.body.password;
  if (typeof username !== 'string' || !username.trim() ||
      typeof password !== 'string' || !password) {
    return res.status(400).render('logreg', { title: 'Вход', error: 'Введите имя и пароль.' });
  }
  username = username.trim();
  try {
    var user = await User.findOne({ username: username });
    if (!user) {
      await User.init(); // Индекс имени должен существовать до первой регистрации.
      user = new User({ username: username, password: password });
      await user.save();
    } else if (!await user.checkPassword(password)) {
      return res.status(401).render('logreg', { title: 'Вход', error: 'Пароль неверный' });
    }

    // При входе меняем идентификатор сессии, сохраняя счётчик посещений.
    var counter = req.session.counter;
    var greeting = req.session.greeting;
    req.session.regenerate(function(err) {
      if (err) return next(err);
      req.session.user_id = user._id;
      req.session.counter = counter;
      req.session.greeting = greeting;
      req.session.save(function(err) {
        if (err) return next(err);
        res.redirect('/');
      });
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).render('logreg', { title: 'Вход', error: 'Это имя уже зарегистрировано. Повторите вход.' });
    }
    next(err);
  }
});

router.post('/logout', function(req, res, next) {
  req.session.destroy(function(err) {
    if (err) return next(err);
    res.clearCookie('connect.sid', { path: '/' });
    res.redirect('/');
  });
});

module.exports = router;
