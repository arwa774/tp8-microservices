# TP8 — Microservices avec REST, GraphQL et gRPC

**Matière :** SoA et Architecture Microservices  
**Enseignant :** Dr. Salah Gontara  
**Classe :** 4Info | **A.U. :** 2025/2026
Arwa elhadj mbarek G2
---

## Description

Ce TP met en œuvre une architecture microservices basée sur **Node.js**, comprenant :

- Deux microservices gRPC indépendants (Films & Séries TV)
- Un **API Gateway** exposant des endpoints **RESTful** et **GraphQL**
- Communication inter-services via **gRPC** (Protocol Buffers)

---

## Architecture

```
Client
  ├── REST  ──────────────────────────────────────────────────────────────────────┐
  │   GET /movies          GET /movies/:id                                         │
  │   GET /tvshows         GET /tvshows/:id                                        │
  │                                                                                │
  └── GraphQL ─────────────► API Gateway (Express + Apollo Server) ──────────────►├─► Movies Microservice    (gRPC :50051)
                               localhost:3000                       gRPC            └─► TVShows Microservice   (gRPC :50052)
```

---

## Stack Technique

| Outil | Rôle |
|---|---|
| `Node.js` | Runtime JavaScript |
| `Express` | Serveur HTTP / API Gateway |
| `@apollo/server` | Serveur GraphQL |
| `graphql` | Langage de requête |
| `@as-integrations/express4` | Intégration Apollo ↔ Express |
| `@grpc/grpc-js` | Communication gRPC |
| `@grpc/proto-loader` | Chargement des fichiers `.proto` |
| `cors` | Gestion des origines croisées |

---

## Structure du Projet

```
tp-microservices/
├── movie.proto              # Schéma Protobuf pour les films
├── tvShow.proto             # Schéma Protobuf pour les séries TV
├── movieMicroservice.js     # Serveur gRPC Films (port 50051)
├── tvShowMicroservice.js    # Serveur gRPC Séries TV (port 50052)
├── schema.gql               # Schéma GraphQL
├── resolvers.js             # Résolveurs GraphQL (appels gRPC)
├── apiGateway.js            # API Gateway REST + GraphQL (port 3000)
└── package.json
```

---

## Installation

```bash
# 1. Créer et accéder au répertoire du projet
mkdir tp-microservices
cd tp-microservices
npm init -y

# 2. Installer les dépendances
npm install express @apollo/server graphql @as-integrations/express4 \
            @grpc/grpc-js @grpc/proto-loader cors
```

---

## Démarrage

Lancer les services dans cet ordre :

```bash
# Terminal 1 – Microservice Films
node movieMicroservice.js

# Terminal 2 – Microservice Séries TV
node tvShowMicroservice.js

# Terminal 3 – API Gateway
node apiGateway.js
```

---

## Tests & Captures

### 1. `GET /movies` — Liste de tous les films

> **Ce que montre cette capture :** Une requête **GET** envoyée à `http://localhost:3000/movies` via Postman. L'API Gateway reçoit la requête REST, effectue un appel gRPC `searchMovies` vers le microservice Films (port 50051), et retourne la liste complète des films au format JSON. On observe ici deux films avec leurs champs `id`, `title` et `description`.

![GET /movies](/captures/image-1.png)

---

### 2. `GET /movies/:id` — Récupération d'un film par ID

> **Ce que montre cette capture :** Une requête **GET** sur `http://localhost:3000/movies/1`. L'API Gateway appelle la méthode gRPC `getMovie` avec l'identifiant fourni dans l'URL (`movie_id: "1"`). Le microservice Films retourne les détails du film correspondant. Cela démontre le routage dynamique REST vers gRPC avec passage de paramètre.

![GET /movies/:id](./captures/image-2.png)

---

### 3. `GET /tvshows` — Liste de toutes les séries TV

> **Ce que montre cette capture :** Une requête **GET** sur `http://localhost:3000/tvshows`. Similaire à l'endpoint `/movies`, l'API Gateway appelle `searchTvshows` via gRPC sur le microservice Séries TV (port 50052). La réponse contient deux séries TV avec leurs informations de base, confirmant que les deux microservices fonctionnent indépendamment en parallèle.

![GET /tvshows](./captures/image-3.png)

---

### 4. `GET /tvshows/:id` — Récupération d'une série TV par ID

> **Ce que montre cette capture :** Une requête **GET** sur `http://localhost:3000/tvshows/1`. L'API Gateway transmet l'identifiant au microservice Séries TV via l'appel gRPC `getTvshow`. Le résultat est une série TV unique avec ses champs `id`, `title` et `description`, illustrant la récupération ciblée d'une ressource.

![GET /tvshows/:id](./captures/image-4.png)

---

### 5. `POST /graphql` — Requête GraphQL pour les films

> **Ce que montre cette capture :** Une requête **POST** GraphQL envoyée à `http://localhost:3000/graphql` avec le corps `{ "query": "{ movies { id title description } }" }`. Apollo Server reçoit la requête, invoque le resolver `movies` qui appelle le microservice Films via gRPC, et retourne une réponse structurée sous `data.movies`. Cette capture illustre la flexibilité de GraphQL qui permet au client de sélectionner exactement les champs souhaités.

![POST /graphql – movies](./captures/image-5.png)

---

## Schéma GraphQL (`schema.gql`)

```graphql
type Movie {
  id: String!
  title: String!
  description: String!
}

type TVShow {
  id: String!
  title: String!
  description: String!
}

type Query {
  movie(id: String!): Movie
  movies: [Movie]
  tvShow(id: String!): TVShow
  tvShows: [TVShow]
}
```

---

## Endpoints Disponibles

### REST

| Méthode | Endpoint | Description |
|---|---|---|
| `GET` | `/movies` | Liste tous les films |
| `GET` | `/movies/:id` | Récupère un film par ID |
| `GET` | `/tvshows` | Liste toutes les séries TV |
| `GET` | `/tvshows/:id` | Récupère une série TV par ID |

### GraphQL

| Endpoint | Type | Description |
|---|---|---|
| `POST /graphql` | Query `movies` | Liste tous les films |
| `POST /graphql` | Query `movie(id)` | Récupère un film par ID |
| `POST /graphql` | Query `tvShows` | Liste toutes les séries TV |
| `POST /graphql` | Query `tvShow(id)` | Récupère une série TV par ID |

---

## Ports Utilisés

| Service | Port |
|---|---|
| API Gateway | `3000` |
| Microservice Films | `50051` |
| Microservice Séries TV | `50052` |
