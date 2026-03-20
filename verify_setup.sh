#!/bin/bash

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo "========================================="
echo "Sarvam AI + Gemini Setup Verification"
echo "========================================="
echo ""

# Check Node backend
echo -e "${YELLOW}Checking Node Backend (Port 5000)...${NC}"
if curl -s http://localhost:5000/health > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Node Backend is running${NC}"
else
    echo -e "${RED}✗ Node Backend not responding on port 5000${NC}"
    echo "  Start with: cd backend && npm start"
fi

# Check Python backend
echo -e "${YELLOW}Checking Python Backend (Port 8000)...${NC}"
if curl -s http://localhost:8000/docs > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Python Backend is running${NC}"
else
    echo -e "${RED}✗ Python Backend not responding on port 8000${NC}"
    echo "  Start with: cd python_backend && python main.py"
fi

# Check SARVAM_API_KEY
echo -e "${YELLOW}Checking SARVAM_API_KEY in backend/.env...${NC}"
if grep -q "SARVAM_API_KEY" backend/.env; then
    if grep "SARVAM_API_KEY=" backend/.env | grep -q "sk_"; then
        echo -e "${GREEN}✓ SARVAM_API_KEY is configured${NC}"
    else
        echo -e "${RED}✗ SARVAM_API_KEY appears to be empty${NC}"
    fi
else
    echo -e "${RED}✗ SARVAM_API_KEY not found in backend/.env${NC}"
    echo "  Add: SARVAM_API_KEY=your_key_here"
fi

# Check GEMINI_API_KEY
echo -e "${YELLOW}Checking GEMINI_API_KEY in python_backend/.env...${NC}"
if grep -q "GEMINI_API_KEY" python_backend/.env; then
    if grep "GEMINI_API_KEY=" python_backend/.env | grep -qv "^#"; then
        echo -e "${GREEN}✓ GEMINI_API_KEY is configured${NC}"
    else
        echo -e "${RED}✗ GEMINI_API_KEY appears to be empty${NC}"
    fi
else
    echo -e "${RED}✗ GEMINI_API_KEY not found in python_backend/.env${NC}"
    echo "  Add: GEMINI_API_KEY=your_key_here"
fi

# Test Sarvam endpoint
echo -e "${YELLOW}Testing Sarvam STT endpoint...${NC}"
response=$(curl -s -X POST http://localhost:5000/api/sarvam/stt \
  -H "Content-Type: application/json" \
  -d '{"audioData":"","language":"en-IN"}' 2>&1)

if echo "$response" | grep -q "error"; then
    echo -e "${YELLOW}! Sarvam endpoint responded (may need valid audio)${NC}"
else
    echo -e "${GREEN}✓ Sarvam endpoint is accessible${NC}"
fi

# Test Gemini endpoint
echo -e "${YELLOW}Testing Gemini question generation...${NC}"
response=$(curl -s -X POST http://localhost:8000/generate-question \
  -H "Content-Type: application/json" \
  -d '{
    "role": "Software Engineer",
    "type": "Technical",
    "category": "System Design",
    "history": []
  }' 2>&1)

if echo "$response" | grep -q "question"; then
    echo -e "${GREEN}✓ Gemini question generation is working${NC}"
elif echo "$response" | grep -q "GEMINI_API_KEY"; then
    echo -e "${RED}✗ GEMINI_API_KEY not found or invalid${NC}"
else
    echo -e "${YELLOW}! Unable to verify Gemini endpoint${NC}"
fi

echo ""
echo "========================================="
echo "Verification Complete"
echo "========================================="
echo ""
echo "To get API keys:"
echo "1. Sarvam AI: https://console.sarvam.ai/"
echo "2. Google Gemini: https://ai.google.dev/"
echo ""
