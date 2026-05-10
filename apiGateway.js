const express = require('express');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@as-integrations/express4');
const cors = require('cors');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const movieProtoPath = 'movie.proto';
const tvShowProtoPath = 'tvShow.proto';
const resolvers = require('./resolvers');
const typeDefs = require('fs').readFileSync('./schema.gql', 'utf8');

const app = express();

const movieProtoDefinition = protoLoader.loadSync(movieProtoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const tvShowProtoDefinition = protoLoader.loadSync(tvShowProtoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const movieProto = grpc.loadPackageDefinition(movieProtoDefinition).movie;
const tvShowProto = grpc.loadPackageDefinition(tvShowProtoDefinition).tvShow;

const server = new ApolloServer({ typeDefs, resolvers });

const startServer = async () => {
  await server.start();

  app.use('/graphql', cors(), express.json(), expressMiddleware(server));

  // ========== MOVIES REST ==========

  // GET tous les films
  app.get('/movies', (req, res) => {
    const client = new movieProto.MovieService('localhost:50051', grpc.credentials.createInsecure());
    client.searchMovies({}, (err, response) => {
      if (err) res.status(500).send(err);
      else res.json(response.movies);
    });
  });

  // GET un film par id
  app.get('/movies/:id', (req, res) => {
    const client = new movieProto.MovieService('localhost:50051', grpc.credentials.createInsecure());
    client.getMovie({ movie_id: req.params.id }, (err, response) => {
      if (err) res.status(500).send(err);
      else res.json(response.movie);
    });
  });

  // POST créer un film
  app.post('/movies', express.json(), (req, res) => {
    const client = new movieProto.MovieService('localhost:50051', grpc.credentials.createInsecure());
    client.createMovie({ title: req.body.title, description: req.body.description }, (err, response) => {
      if (err) res.status(500).send(err);
      else res.json(response.movie);
    });
  });

  // PUT modifier un film
  app.put('/movies/:id', express.json(), (req, res) => {
    const client = new movieProto.MovieService('localhost:50051', grpc.credentials.createInsecure());
    client.updateMovie({ movie_id: req.params.id, title: req.body.title, description: req.body.description }, (err, response) => {
      if (err) res.status(500).send(err);
      else res.json(response.movie);
    });
  });

  // DELETE supprimer un film
  app.delete('/movies/:id', (req, res) => {
    const client = new movieProto.MovieService('localhost:50051', grpc.credentials.createInsecure());
    client.deleteMovie({ movie_id: req.params.id }, (err, response) => {
      if (err) res.status(500).send(err);
      else res.json({ message: response.message });
    });
  });

  // ========== TVSHOWS REST ==========

  // GET toutes les séries
  app.get('/tvshows', (req, res) => {
    const client = new tvShowProto.TVShowService('localhost:50052', grpc.credentials.createInsecure());
    client.searchTvshows({}, (err, response) => {
      if (err) res.status(500).send(err);
      else res.json(response.tv_shows);
    });
  });

  // GET une série par id
  app.get('/tvshows/:id', (req, res) => {
    const client = new tvShowProto.TVShowService('localhost:50052', grpc.credentials.createInsecure());
    client.getTvshow({ tv_show_id: req.params.id }, (err, response) => {
      if (err) res.status(500).send(err);
      else res.json(response.tv_show);
    });
  });

  // POST créer une série
  app.post('/tvshows', express.json(), (req, res) => {
    const client = new tvShowProto.TVShowService('localhost:50052', grpc.credentials.createInsecure());
    client.createTvshow({ title: req.body.title, description: req.body.description }, (err, response) => {
      if (err) res.status(500).send(err);
      else res.json(response.tv_show);
    });
  });

  // PUT modifier une série
  app.put('/tvshows/:id', express.json(), (req, res) => {
    const client = new tvShowProto.TVShowService('localhost:50052', grpc.credentials.createInsecure());
    client.updateTvshow({ tv_show_id: req.params.id, title: req.body.title, description: req.body.description }, (err, response) => {
      if (err) res.status(500).send(err);
      else res.json(response.tv_show);
    });
  });

  // DELETE supprimer une série
  app.delete('/tvshows/:id', (req, res) => {
    const client = new tvShowProto.TVShowService('localhost:50052', grpc.credentials.createInsecure());
    client.deleteTvshow({ tv_show_id: req.params.id }, (err, response) => {
      if (err) res.status(500).send(err);
      else res.json({ message: response.message });
    });
  });

  const port = 3000;
  app.listen(port, () => {
    console.log(`API Gateway en cours d'exécution sur le port ${port}`);
  });
};

startServer();