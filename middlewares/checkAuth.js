module.exports = function(req, res, next) {
  if (!res.locals.user) return res.redirect('/');
  next();
};
