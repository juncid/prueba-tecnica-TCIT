# Prueba Técnica TCIT — Posts Manager

Aplicación CRUD de posts con React en el frontend, Node.js/Express en el backend y PostgreSQL como base de datos. Todo orquestado con Docker Compose.

---

## Stack

| Capa       | Tecnología                        |
|------------|-----------------------------------|
| Frontend   | React 19, Redux Toolkit, Ant Design, Vite |
| Backend    | Node.js, Express 5, Sequelize, TypeScript |
| Base de datos | PostgreSQL 15                  |
| Servidor   | Nginx (reverse proxy + SPA)       |
| Contenedores | Docker + Docker Compose         |

---

## Requisitos previos

- [Docker](https://docs.docker.com/get-docker/) >= 24
- [Docker Compose](https://docs.docker.com/compose/) >= 2.20
- Puerto **8080** libre (frontend)
- Puerto **5000** libre (backend)
- Puerto **5432** libre (base de datos)

---

## Levantar la aplicación con Docker Compose

Este es el método recomendado. Levanta todos los servicios con un solo comando.

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd prueba-tecnica-TCIT
```

### 2. Construir y levantar los servicios

```bash
docker-compose up --build
```

Esto construye las imágenes y levanta:
- **posts_db** — PostgreSQL en el puerto `5432`
- **posts_backend** — API REST en el puerto `5000`
- **posts_frontend** — Interfaz web en el puerto `8080`

> La primera ejecución puede tomar unos minutos mientras se descargan las imágenes base y se instalan las dependencias.

### 3. Acceder a la aplicación

| Recurso           | URL                              |
|-------------------|----------------------------------|
| Aplicación web    | http://localhost:8080            |
| API REST          | http://localhost:5000/api/posts  |
| Swagger / Docs    | http://localhost:5000/api/docs   |

### 4. Detener los servicios

```bash
docker-compose down
```

Para eliminar también el volumen de la base de datos:

```bash
docker-compose down -v
```

---

## Levantar en modo desarrollo (sin Docker)

### Requisitos adicionales

- [Node.js](https://nodejs.org/) >= 20
- PostgreSQL corriendo localmente

### Backend

```bash
cd backend
npm install
```

Crea un archivo `.env` en `backend/` con las variables de entorno:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=posts_db
DB_USER=posts_user
DB_PASSWORD=posts_password
```

Inicia el servidor en modo desarrollo:

```bash
npm run dev
```

El backend estará disponible en `http://localhost:5000`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

El frontend estará disponible en `http://localhost:5173`.

> En modo desarrollo, asegúrate de que el backend esté corriendo en el puerto `5000`.

---

## Ejecutar tests

### Backend

```bash
cd backend
npm run test
```

### Frontend

```bash
cd frontend
npm run test
```

---

## Variables de entorno

| Variable      | Descripción                  | Valor por defecto |
|---------------|------------------------------|-------------------|
| `PORT`        | Puerto del servidor backend  | `5000`            |
| `DB_HOST`     | Host de la base de datos     | `db`              |
| `DB_PORT`     | Puerto de PostgreSQL         | `5432`            |
| `DB_NAME`     | Nombre de la base de datos   | `posts_db`        |
| `DB_USER`     | Usuario de PostgreSQL        | `posts_user`      |
| `DB_PASSWORD` | Contraseña de PostgreSQL     | `posts_password`  |

---

## Estructura del proyecto

```
prueba-tecnica-TCIT/
├── docker-compose.yaml
├── backend/
│   ├── dockerfile
│   ├── src/
│   │   ├── App.ts
│   │   ├── index.ts
│   │   ├── config/         # Base de datos y Swagger
│   │   ├── middleware/     # Error handler y logger
│   │   ├── models/         # Modelos Sequelize
│   │   ├── routes/         # Endpoints de la API
│   │   └── utils/          # Utilidades y manejo de errores
│   └── __test__/           # Tests del backend
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    └── src/
        ├── components/     # Componentes React
        ├── services/       # Llamadas a la API
        ├── store/          # Redux slices
        └── types/          # Tipos TypeScript
```
