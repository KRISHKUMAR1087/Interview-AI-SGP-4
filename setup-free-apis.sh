#!/bin/bash
# FREE API SETUP HELPER
# This script helps you configure free APIs for Interview Pro

echo "🚀 Interview Pro - Free API Setup Helper"
echo "======================================="
echo ""

# Function to add API key to .env
add_api_key() {
    local key_name=$1
    local prompt=$2
    local file=$3
    
    echo ""
    echo "Enter your $key_name (press Enter to skip):"
    read -p "> " api_key
    
    if [ ! -z "$api_key" ]; then
        # Remove existing key if it exists
        sed -i "/$key_name=/d" "$file" 2>/dev/null || true
        
        # Add new key
        echo "$key_name=$api_key" >> "$file"
        echo "✅ $key_name added!"
    else
        echo "⏭️  Skipped $key_name"
    fi
}

# Check if we're in the right directory
if [ ! -f "backend/.env" ]; then
    echo "❌ Error: backend/.env not found!"
    echo "Please run this script from the project root directory"
    exit 1
fi

echo "Available Free APIs:"
echo "1. Hugging Face - Text analysis (https://huggingface.co/settings/tokens)"
echo "2. Cohere - Text generation (https://dashboard.cohere.com/api-keys)"
echo "3. Together AI - LLM inference (https://www.together.ai/)"
echo "4. Google Cloud - Speech-to-Text (https://console.cloud.google.com/)"
echo ""

# Configure each API
add_api_key "HUGGING_FACE_API_KEY" "Hugging Face API Key" "backend/.env"
add_api_key "COHERE_API_KEY" "Cohere API Key" "backend/.env"
add_api_key "TOGETHER_API_KEY" "Together AI API Key" "backend/.env"
add_api_key "GOOGLE_CLOUD_API_KEY" "Google Cloud API Key" "backend/.env"

echo ""
echo "======================================="
echo "✅ Setup Complete!"
echo ""
echo "Next steps:"
echo "1. Restart your backend: cd backend && npm run dev"
echo "2. Your free APIs are now active!"
echo "3. Start an interview and enjoy AI-powered feedback!"
echo ""
echo "📖 For more details, see: FREE_API_INTEGRATION.md"
