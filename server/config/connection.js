const mongoose = require('mongoose');

// useNewUrlParser and useUnifiedTopology were removed in the MongoDB driver
// bundled with Mongoose 9; passing them now throws.
mongoose.connect(
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/snake-scores'
);

module.exports = mongoose.connection;
