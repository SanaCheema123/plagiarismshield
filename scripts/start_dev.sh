#!/bin/bash
# ─────────────────────────────────────────────────────────────
# PlagiarismShield — Quick Start Script
# Run: bash scripts/start_dev.sh
# ─────────────────────────────────────────────────────────────

set -e
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}▶ Setting up PlagiarismShield...${NC}"

# Copy env if not exists
if [ ! -f .env ]; then
  cp .env.example .env
  echo -e "${GREEN}✓ Created .env from .env.example${NC}"
fi

# Backend setup
echo -e "\n${BLUE}▶ Setting up backend...${NC}"
cd backend
python -m venv venv 2>/dev/null || true
source venv/bin/activate 2>/dev/null || source venv/Scripts/activate 2>/dev/null
pip install -r requirements.txt -q
python -m spacy download en_core_web_sm -q
python -c "import nltk; nltk.download('stopwords', quiet=True); nltk.download('punkt', quiet=True); nltk.download('wordnet', quiet=True)"
echo -e "${GREEN}✓ Backend dependencies installed${NC}"

# Run migrations
alembic upgrade head 2>/dev/null || echo "  (skipped migrations — DB may not be running)"

# Seed DB
python ../scripts/seed_db.py 2>/dev/null || echo "  (skipped seed — DB may not be running)"
cd ..

# Frontend setup
echo -e "\n${BLUE}▶ Setting up frontend...${NC}"
cd frontend
npm install --silent
echo -e "${GREEN}✓ Frontend dependencies installed${NC}"
cd ..

echo -e "\n${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}  Setup complete!${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo "  To start the backend:"
echo "    cd backend && source venv/bin/activate"
echo "    uvicorn app.main:app --reload --port 8000"
echo ""
echo "  To start the frontend (new terminal):"
echo "    cd frontend && npm run dev"
echo ""
echo "  Or use Docker Compose (all-in-one):"
echo "    docker-compose up --build"
echo ""
echo "  API docs: http://localhost:8000/docs"
echo "  App:      http://localhost:5173"
echo "  Login:    admin@plagiarismshield.com / admin123"
echo ""
