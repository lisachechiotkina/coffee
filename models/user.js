var mongoose = require('mongoose');
var crypto = require('crypto');
var scrypt = require('util').promisify(crypto.scrypt);
var Schema = mongoose.Schema;

var userSchema = new Schema({
  username: { type: String, unique: true, required: true },
  hashedPassword: { type: String, required: true },
  salt: { type: String, required: true },
  created: { type: Date, default: Date.now }
});

userSchema.virtual('password').set(function(password) {
  this.$locals.password = password;
});

userSchema.methods.encryptPassword = async function(password) {
  var hash = await scrypt(password, this.salt, 64);
  return hash.toString('hex');
};

userSchema.methods.checkPassword = async function(password) {
  var actual = Buffer.from(await this.encryptPassword(password), 'hex');
  var expected = Buffer.from(this.hashedPassword, 'hex');
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
};

// В коллекцию попадают только соль и хеш. Вычисляем хеш перед проверкой полей.
userSchema.pre('validate', async function() {
  if (this.$locals.password) {
    this.salt = crypto.randomBytes(16).toString('hex');
    this.hashedPassword = await this.encryptPassword(this.$locals.password);
    delete this.$locals.password;
  }
});

module.exports.User = mongoose.model('User', userSchema);
