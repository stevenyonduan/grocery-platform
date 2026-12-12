# Grocery Platform

A grocery search, inventory, demand-intelligence, and site-selection platform.

The platform is designed to:
- Help consumers find affordable groceries by price, distance, availability, and total trip cost
- Help stores upload and manage inventory/pricing data
- Eventually generate demand intelligence, food-access insights, and grocery site-selection recommendations

See the [Mercat brand and UI guide](docs/brand.md) before designing or changing the store portal or consumer app.

## Tech Stack

### Current Setup
- **Backend API:** FastAPI
- **Database:** PostgreSQL
- **ORM / Migrations:** SQLAlchemy + Alembic
- **Local Database Environment:** Docker Compose

### Planned Frontend
- **Store Portal:** Next.js / React
- **Consumer App:** React Native / Expo

## Current Project Structure

```txt
grocery-platform/
├── backend/
│   ├── alembic/
│   ├── app/
│   │   ├── db/
│   │   │   └── database.py
│   │   └── main.py
│   ├── .env.example
│   ├── alembic.ini
│   └── requirements.txt
├── store-portal/
│   ├── app/
│   ├── public/
│   ├── package.json
│   ├── package-lock.json
│   └── next.config.ts
├── docs/
├── docker-compose.yml
├── .gitignore
└── README.md

```

## Prerequisites

Before running the project locally, install:

- Python 3.10+
- Docker Desktop
- Git

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/stevenyonduan/grocery-platform.git
cd grocery-platform
```

### 2. Start PostgreSQL with Docker

From the project root:

```bash
docker compose up -d
```

To confirm it is running:

```bash
docker ps
```

You should see a container named:

```txt
grocery_platform_db
```

### 3. Set up the backend environment

Enter the backend folder:

```bash
cd backend
```

Create and activate a virtual environment:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 4. Create the backend environment file

Copy the example environment file:

```bash
cp .env.example .env
```

The file should contain:

```env
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/grocery_platform
```

### 5. Run database migrations

From inside `backend/`:

```bash
alembic upgrade head
```

### 6. Run the FastAPI backend

```bash
uvicorn app.main:app --reload
```

The API should now be available at:

```txt
http://127.0.0.1:8000
```


## Store Portal Frontend Setup

From the project root, enter the store portal folder:

```bash
cd store-portal
```

Install frontend dependencies:

```bash
npm install
```

Run the Next.js development server:

```bash
npm run dev
```

The store portal should now be available at:

```txt
http://localhost:3000
```

## Useful Local URLs

- Root API route:  
  `http://127.0.0.1:8000/`

- Health check:  
  `http://127.0.0.1:8000/health`

- Database connection check:  
  `http://127.0.0.1:8000/db-check`

- Interactive API docs:  
  `http://127.0.0.1:8000/docs`

## Current API Endpoints

### `GET /`
Returns a basic API running message.

### `GET /health`
Confirms the FastAPI server is running.

### `GET /db-check`
Confirms the backend can connect to the PostgreSQL database.

## Git Workflow

To keep collaboration organized:

1. Pull the latest `main`
2. Create a feature branch
3. Make changes and commit them
4. Push the branch
5. Open a pull request into `main`

Example:

```bash
git checkout main
git pull origin main
git checkout -b feature/example-task
```

After committing:

```bash
git push origin feature/example-task
```

## Planned MVP Direction

The first MVP should focus on:

1. Backend foundation for stores, products, inventory, searches, and feedback
2. Store inventory upload through CSV/Excel
3. Consumer product search
4. Demand logging
5. Feedback loop for price and availability accuracy

The first successful demo should show:
- A store can upload inventory
- A user can search for a product
- The system returns ranked store results
- Search demand and user feedback are recorded
