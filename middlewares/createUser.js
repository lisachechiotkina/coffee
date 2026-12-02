var User = require('../models/user').User;

module.exports = async function(req, res, next) {
  res.locals.user = null;
  if (!req.session.user_id) return next();

  try {
    res.locals.user = await User.findById(req.session.user_id).select('username');
    next();
  } catch (err) {
    next(err);
  }
};
