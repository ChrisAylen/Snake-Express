const { Schema, model } = require('mongoose');
const dateFormat = require('../utils/dateFormat');

// Create a score model that includes a pointer to user, score, and date
const scoreSchema = new Schema({
  
  username: {
    
    type: String,
    required: true,
    trim: true,
    },
  score: {
    type: Number,
    required: true,
  },
  createdDate: {
    type: Date,
    default: Date.now,
    required: true,
  },
});



// The model name must match the ref used by User.scores ('Score'); mongoose
// model names are case-sensitive, so 'score' made every populate fail with
// "Schema hasn't been registered for model Score". Both spellings pluralise
// to the same 'scores' collection, so no data migration is involved.
const Score = model('Score', scoreSchema);

module.exports = Score;
