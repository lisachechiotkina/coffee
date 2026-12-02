var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res, next) {
  req.session.greeting = 'Hi!!!';
  res.render('index', { title: 'Кофе', counter: req.session.counter });
});

router.get('/logreg', function(req, res, next) {
  res.render('logreg', { title: 'Вход' });
});

router.post('/logreg', function(req, res, next) {
  var username = req.body.username;
  var password = req.body.password;
  if (typeof username !== 'string' || !username.trim() ||
      typeof password !== 'string' || !password) {
    return res.status(400).send('Введите имя и пароль.');
  }
  res.send('Имя и пароль получены.');
});

module.exports = router;
