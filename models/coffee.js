var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var coffeeSchema = new Schema({
  title: String,
  nick: { type: String, unique: true, required: true },
  avatar: String,
  desc: String,
  created: {
    type: Date,
    default: Date.now
  }
});

// Ветке 8.4 соответствует coffees, а createDB.js заполняет drinks.
module.exports.Coffee = mongoose.model("Coffee", coffeeSchema, process.env.COFFEE_COLLECTION || 'coffees');
