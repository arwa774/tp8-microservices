const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const movieProtoPath = 'movie.proto';
const movieProtoDefinition = protoLoader.loadSync(movieProtoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const movieProto = grpc.loadPackageDefinition(movieProtoDefinition).movie;

// Base de données temporaire (tableau)
let movies = [
  { id: '1', title: 'Exemple de film 1', description: 'Ceci est le premier exemple de film.' },
  { id: '2', title: 'Exemple de film 2', description: 'Ceci est le deuxième exemple de film.' },
];

const movieService = {
  getMovie: (call, callback) => {
    const movie = movies.find(m => m.id === call.request.movie_id);
    if (movie) {
      callback(null, { movie });
    } else {
      callback({ code: 404, message: 'Film non trouvé' });
    }
  },

  searchMovies: (call, callback) => {
    callback(null, { movies });
  },

  createMovie: (call, callback) => {
    const newMovie = {
      id: String(movies.length + 1),
      title: call.request.title,
      description: call.request.description,
    };
    movies.push(newMovie);
    callback(null, { movie: newMovie });
  },

  updateMovie: (call, callback) => {
    const index = movies.findIndex(m => m.id === call.request.movie_id);
    if (index !== -1) {
      movies[index] = {
        id: call.request.movie_id,
        title: call.request.title,
        description: call.request.description,
      };
      callback(null, { movie: movies[index] });
    } else {
      callback({ code: 404, message: 'Film non trouvé' });
    }
  },

  deleteMovie: (call, callback) => {
    const index = movies.findIndex(m => m.id === call.request.movie_id);
    if (index !== -1) {
      movies.splice(index, 1);
      callback(null, { message: 'Film supprimé avec succès' });
    } else {
      callback({ code: 404, message: 'Film non trouvé' });
    }
  },
};

const server = new grpc.Server();
server.addService(movieProto.MovieService.service, movieService);
const port = 50051;
server.bindAsync(`0.0.0.0:${port}`, grpc.ServerCredentials.createInsecure(), (err, port) => {
  if (err) {
    console.error('Échec de la liaison du serveur:', err);
    return;
  }
  console.log(`Le serveur s'exécute sur le port ${port}`);
});
console.log(`Microservice de films en cours d'exécution sur le port ${port}`);