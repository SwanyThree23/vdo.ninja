#!/bin/bash
# Copy code files
cp -r backend frontend ai-engine docker-compose.yml .

# Deploy
chmod +x deploy.sh
./deploy.sh

# Open browser
sleep 5
open http://localhost:3000
