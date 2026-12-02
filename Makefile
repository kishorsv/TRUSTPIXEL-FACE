.PHONY: help install dev build test lint format clean db-migrate db-seed docker-up docker-down

# Default target
help:
	@echo "TRUSTPIXEL Development Commands"
	@echo ""
	@echo "Setup:"
	@echo "  make install          - Install all dependencies"
	@echo "  make install-frontend - Install frontend dependencies"
	@echo "  make install-backend  - Install backend dependencies"
	@echo ""
	@echo "Development:"
	@echo "  make dev              - Start all services (docker-compose)"
	@echo "  make dev-frontend     - Start frontend dev server"
	@echo "  make dev-backend      - Start backend dev server"
	@echo "  make dev-worker       - Start Celery worker"
	@echo ""
	@echo "Database:"
	@echo "  make db-migrate       - Run database migrations"
	@echo "  make db-seed          - Seed model registry"
	@echo "  make db-reset         - Reset database (drop + migrate + seed)"
	@echo ""
	@echo "Testing:"
	@echo "  make test             - Run all tests"
	@echo "  make test-frontend    - Run frontend tests"
	@echo "  make test-backend     - Run backend tests"
	@echo ""
	@echo "Code Quality:"
	@echo "  make lint             - Run all linters"
	@echo "  make format           - Format all code"
	@echo "  make type-check       - Run type checkers"
	@echo ""
	@echo "Build:"
	@echo "  make build            - Build all Docker images"
	@echo "  build-frontend        - Build frontend"
	@echo "  build-backend         - Build backend"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-up        - Start all services"
	@echo "  make docker-down      - Stop all services"
	@echo "  make docker-logs      - View service logs"
	@echo "  make docker-clean     - Remove containers and volumes"
	@echo ""
	@echo "Utilities:"
	@echo "  make clean            - Clean build artifacts"
	@echo "  make pre-commit       - Run pre-commit hooks"

# Installation
install: install-frontend install-backend

install-frontend:
	cd frontend && npm ci

install-backend:
	cd backend && python -m pip install --upgrade pip && pip install -r requirements.txt

# Development
dev: docker-up

dev-frontend:
	cd frontend && npm run dev

dev-backend:
	cd backend && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

dev-worker:
	cd backend && celery -A app.workers.celery_app worker --loglevel=info --concurrency=2

# Database
db-migrate:
	cd backend && alembic upgrade head

db-seed:
	cd backend && python database/seeds/seed_models.py

db-reset:
	cd backend && alembic downgrade base && alembic upgrade head && python database/seeds/seed_models.py

# Testing
test: test-frontend test-backend

test-frontend:
	cd frontend && npm run test -- --run

test-backend:
	cd backend && pytest -v

# Code Quality
lint: lint-frontend lint-backend

lint-frontend:
	cd frontend && npm run lint

lint-backend:
	cd backend && black --check . && isort --check-only . && flake8 . && mypy app/

format: format-frontend format-backend

format-frontend:
	cd frontend && npm run format

format-backend:
	cd backend && black . && isort .

type-check:
	cd frontend && npx tsc --noEmit
	cd backend && mypy app/

# Build
build: build-frontend build-backend

build-frontend:
	cd frontend && npm run build

build-backend:
	cd backend && python -m compileall app/

# Docker
docker-up:
	docker-compose up -d

docker-down:
	docker-compose down

docker-logs:
	docker-compose logs -f

docker-clean:
	docker-compose down -v --remove-orphans
	docker system prune -f

# Clean
clean:
	rm -rf frontend/dist frontend/node_modules frontend/.vite
	rm -rf backend/__pycache__ backend/.pytest_cache backend/.coverage
	rm -rf backend/app/__pycache__ backend/app/**/__pycache__
	find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete

# Pre-commit
pre-commit:
	pre-commit run --all-files

# CI Simulation
ci: lint test build

# Quick checks
check: lint-frontend lint-backend test-frontend test-backend