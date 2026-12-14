require('dotenv').config({ quiet: true });

const express = require('express');
const { rateLimit } = require('express-rate-limit');
const { ApolloServer } = require('apollo-server-express');
const path = require('path');
const { authMiddleware } = require('./utils/auth');

const { typeDefs, resolvers } = require('./schemas');
const db = require('./config/connection');

const PORT = process.env.PORT || 3001;
const app = express();
const server = new ApolloServer({
  typeDefs,
  resolvers,
  context: authMiddleware,
  // Without this Apollo keeps persisted queries in an unbounded cache, which
  // it warns is a memory-exhaustion DoS vector.
  cache: 'bounded',
});

// Cap requests per client IP. The game itself only issues a handful of
// requests per round, so this only bites floods such as password guessing
// against the login mutation.
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    errors: [{ message: 'Too many requests. Please slow down and try again.' }],
  },
});

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use('/graphql', apiLimiter);

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
}

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/build/index.html'));
});

// Create a new instance of an Apollo server with the GraphQL schema
const startApolloServer = async (typeDefs, resolvers) => {
  await server.start();
  server.applyMiddleware({ app });
  
  db.once('open', () => {
    app.listen(PORT, () => {
      console.log(`API server running on port ${PORT}!`);
      console.log(`Use GraphQL at http://localhost:${PORT}${server.graphqlPath}`);
    })
  })
  };
  
// Call the async function to start the server
  startApolloServer(typeDefs, resolvers);
