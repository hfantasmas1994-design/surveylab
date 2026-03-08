# SurveyLab

Plataforma web para crear, publicar y analizar encuestas academicas con validacion estadistica.

## Funcionalidades

- Crear encuestas con multiples tipos de preguntas (Likert, opcion multiple, texto, ranking, etc.)
- Publicar encuestas con enlace publico y codigo QR
- Recopilar respuestas anonimas o autenticadas
- Analisis estadistico: Alpha de Cronbach, analisis factorial, matriz de correlaciones
- Exportar datos en CSV, Excel y SPSS
- Calculadora de tamano de muestra
- Autenticacion con email/password, Google OAuth y GitHub OAuth
- Panel de administracion

## Requisitos previos

- **Node.js** v18 o superior - [Descargar](https://nodejs.org/)
- **PostgreSQL** v14 o superior - [Descargar](https://www.postgresql.org/download/)
- **Git** - [Descargar](https://git-scm.com/)

## Instalacion

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/surveylab.git
cd surveylab
```

### 2. Configurar la base de datos

Crear una base de datos en PostgreSQL:

```sql
CREATE DATABASE surveylab;
```

### 3. Configurar el servidor (backend)

```bash
cd surveylab-server
npm install
```

Copiar el archivo de variables de entorno y editarlo con tus credenciales:

```bash
cp .env.example .env
```

Editar el archivo `.env` con tu configuracion:
- `DATABASE_URL` - Actualizar con tu usuario y contraseña de PostgreSQL
- `JWT_SECRET` - Cambiar por una clave secreta segura
- Los campos de OAuth son opcionales (Google y GitHub login)

Ejecutar las migraciones de la base de datos:

```bash
npx prisma migrate dev
npx prisma generate
```

(Opcional) Cargar datos de ejemplo:

```bash
npx prisma db seed
```

Esto crea dos usuarios de prueba:
- Admin: `admin@surveylab.com` / `Admin1234`
- Demo: `demo@surveylab.com` / `Demo1234`

### 4. Configurar el cliente (frontend)

```bash
cd ../surveylab-client
npm install
```

Copiar el archivo de variables de entorno:

```bash
cp .env.example .env
```

Los campos de OAuth son opcionales. Sin ellos, solo funcionara el login con email/password.

### 5. Ejecutar la aplicacion

Abrir **dos terminales**:

**Terminal 1 - Servidor:**
```bash
cd surveylab-server
npm run dev
```
El servidor se ejecuta en `http://localhost:3001`

**Terminal 2 - Cliente:**
```bash
cd surveylab-client
npm run dev
```
El cliente se ejecuta en `http://localhost:5173`

Abrir `http://localhost:5173` en el navegador.

## Estructura del proyecto

```
surveylab/
├── surveylab-client/          # Frontend (React + Vite + Tailwind)
│   ├── src/
│   │   ├── components/        # Componentes reutilizables
│   │   ├── pages/             # Paginas de la aplicacion
│   │   ├── hooks/             # Custom hooks (auth, surveys, etc.)
│   │   ├── services/          # Comunicacion con la API
│   │   └── utils/             # Utilidades
│   └── package.json
│
├── surveylab-server/          # Backend (Express + Prisma + PostgreSQL)
│   ├── src/
│   │   ├── controllers/       # Logica de los endpoints
│   │   ├── routes/            # Definicion de rutas
│   │   ├── middleware/        # Autenticacion y autorizacion
│   │   └── services/          # Logica de negocio (stats, export, QR)
│   ├── prisma/                # Schema y migraciones de la BD
│   ├── seed/                  # Datos de ejemplo
│   └── package.json
│
└── README.md
```

## Tecnologias

| Frontend | Backend |
|----------|---------|
| React 18 | Express.js |
| Vite | Prisma ORM |
| Tailwind CSS | PostgreSQL |
| Recharts | JWT Auth |
| Framer Motion | bcrypt |
| Axios | simple-statistics |
| React Router | ExcelJS |
