const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const tvShowProtoPath = 'tvShow.proto';
const tvShowProtoDefinition = protoLoader.loadSync(tvShowProtoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const tvShowProto = grpc.loadPackageDefinition(tvShowProtoDefinition).tvShow;

// Base de données temporaire (tableau)
let tvShows = [
  { id: '1', title: 'Exemple de série TV 1', description: 'Ceci est le premier exemple de série TV.' },
  { id: '2', title: 'Exemple de série TV 2', description: 'Ceci est le deuxième exemple de série TV.' },
];

const tvShowService = {
  getTvshow: (call, callback) => {
    const tv_show = tvShows.find(t => t.id === call.request.tv_show_id);
    if (tv_show) {
      callback(null, { tv_show });
    } else {
      callback({ code: 404, message: 'Série TV non trouvée' });
    }
  },

  searchTvshows: (call, callback) => {
    callback(null, { tv_shows: tvShows });
  },

  createTvshow: (call, callback) => {
    const newTVShow = {
      id: String(tvShows.length + 1),
      title: call.request.title,
      description: call.request.description,
    };
    tvShows.push(newTVShow);
    callback(null, { tv_show: newTVShow });
  },

  updateTvshow: (call, callback) => {
    const index = tvShows.findIndex(t => t.id === call.request.tv_show_id);
    if (index !== -1) {
      tvShows[index] = {
        id: call.request.tv_show_id,
        title: call.request.title,
        description: call.request.description,
      };
      callback(null, { tv_show: tvShows[index] });
    } else {
      callback({ code: 404, message: 'Série TV non trouvée' });
    }
  },

  deleteTvshow: (call, callback) => {
    const index = tvShows.findIndex(t => t.id === call.request.tv_show_id);
    if (index !== -1) {
      tvShows.splice(index, 1);
      callback(null, { message: 'Série TV supprimée avec succès' });
    } else {
      callback({ code: 404, message: 'Série TV non trouvée' });
    }
  },
};

const server = new grpc.Server();
server.addService(tvShowProto.TVShowService.service, tvShowService);
const port = 50052;
server.bindAsync(`0.0.0.0:${port}`, grpc.ServerCredentials.createInsecure(), (err, port) => {
  if (err) {
    console.error('Échec de la liaison du serveur:', err);
    return;
  }
  console.log(`Le serveur s'exécute sur le port ${port}`);
});
console.log(`Microservice de séries TV en cours d'exécution sur le port ${port}`);