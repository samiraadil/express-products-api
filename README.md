# Express Products API — MongoDB + Redis

API REST avec Express. Les produits sont importés depuis [DummyJSON](https://dummyjson.com/docs/products), stockés dans MongoDB, puis servis avec pagination et cache Redis.

## Fonctionnalités

- `GET /seed/products` : récupère les produits DummyJSON et les insère dans MongoDB uniquement s'ils ne sont pas déjà présents. L'identifiant `id` de DummyJSON sert à éviter les doublons.
- `GET /products?limit=10&skip=0` : récupère une page de produits depuis MongoDB.
- Redis met en cache les réponses dont l'URL commence par `/products`. La clé inclut l'URL complète et donc les paramètres de pagination.
- Chaque réponse de `/products` contient `cache` (`HIT` ou `MISS`) et `duration`.
- Le cache est invalidé après l'opération de seed.

## Prérequis

- Node.js 18 ou supérieur (utilisation de `fetch` natif)
- MongoDB en fonctionnement
- Redis en fonctionnement

## Installation

```bash
git clone https://github.com/VOTRE-NOM/express-products-api.git
cd express-products-api
npm install
```

Créer un fichier `.env` à partir de `.env.example`, puis adapter les valeurs si nécessaire :

```bash
cp .env.example .env
```

Démarrer MongoDB et Redis, puis lancer l'API :

```bash
npm run dev
```

L'API écoute par défaut sur `http://localhost:3000`.

## Tester les endpoints

### 1. Importer les produits

```http
GET http://localhost:3000/seed/products
```

Exemple de réponse :

```json
{
  "message": "Import terminé. Les produits déjà présents ont été conservés.",
  "receivedFromDummyJSON": 194,
  "totalInDatabase": 194
}
```

Le nombre exact dépend des données fournies par DummyJSON au moment de l'appel. Répéter cet endpoint ne crée pas de doublons.

### 2. Récupérer les produits

```http
GET http://localhost:3000/products?limit=10&skip=0
```

Au premier appel, la réponse contient `"cache": "MISS"` car les données viennent de MongoDB. Au deuxième appel identique, elle contient `"cache": "HIT"` car les données viennent de Redis.

Exemple de structure :

```json
{
  "products": [],
  "total": 194,
  "limit": 10,
  "skip": 0,
  "cache": "MISS",
  "duration": "3.42 ms"
}
```

`duration` est mesuré en millisecondes pour la requête courante. Il peut donc varier entre un HIT et un MISS.

### Paramètres

| Paramètre | Description | Valeur par défaut |
|---|---|---:|
| `limit` | Nombre de produits (maximum 100) | 10 |
| `skip` | Nombre de produits à ignorer | 0 |

Exemple : `/products?limit=5&skip=10` retourne la page commençant après les 10 premiers produits.

## Dépannage

- `ECONNREFUSED` pour MongoDB : vérifier que MongoDB est démarré et que `MONGODB_URI` est correct.
- `ECONNREFUSED` pour Redis : vérifier que Redis est démarré et que `REDIS_URL` est correct.
- Le seed nécessite une connexion Internet pour accéder à DummyJSON.

## Structure du projet

```text
express-products-api/
├── src/
│   ├── routes/
│   │   ├── products.js
│   │   └── seed.js
│   ├── config.js
│   ├── db.js
│   ├── redis.js
│   └── server.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Technologies

- Node.js et Express
- MongoDB avec le package `mongodb`
- Redis avec le package `redis`
- DummyJSON comme source de données de démonstration
