const { Schema, model } = require('mongoose');
const bcrypt = require('bcrypt');
//const scoreSchema = require('./Score');

const userSchema = new Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    match: [/.+@.+\..+/, 'Must match an email address!'],
  },
  password: {
    type: String,
    required: true,
    minlength: 5,
  },
  scores: [
    {
      type: Schema.Types.ObjectId,
      ref: 'Score',
    },
  ],
});

// Mongoose 9 no longer passes a `next` callback to async middleware, and
// calling one throws "next is not a function". The promise returned by this
// async function is what signals completion.
userSchema.pre('save', async function () {
  if (this.isNew || this.isModified('password')) {
    const saltRounds = 10;
    this.password = await bcrypt.hash(this.password, saltRounds);
  }
});

userSchema.methods.isCorrectPassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

const User = model('User', userSchema);

module.exports = User;
