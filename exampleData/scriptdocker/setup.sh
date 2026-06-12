#!/bin/bash
#set DISPLAY=:99 to avoid warning
cd sockpuppetbrowser
sudo DISPLAY=:99 docker-compose -f docker-compose.yml -f ../docker-compose.reset.yml -f ../docker-compose.override.yml down --remove-orphans
sudo DISPLAY=:99 docker-compose -f docker-compose.yml -f ../docker-compose.reset.yml -f ../docker-compose.override.yml up -d
cd ..

#install certificate
#sudo docker exec sockpuppetbrowser su update-ca-certificates

# Remove existing container if it exists
#docker stop browserless 2>/dev/null || true
#docker rm browserless 2>/dev/null || true

# Run the browserless container with new image
#docker run -d --name browserless -e ENABLE_CORS=true -e ALLOW_GET=true -e ALLOW_FILE_PROTOCOL=true -e "TOKEN=test" -e "DEFAULT_LAUNCH_ARGS=[\"--window-size=1920,1080\"]" --restart unless-stopped -p 3077:3000 --shm-size="2g" ghcr.io/browserless/chrome:latest

#docker run -d -e SCREEN_WIDTH=1920 -e SCREEN_HEIGHT=1080 -p 127.0.0.1:3077:3000 dgtlmoon/sockpuppetbrowser

#WORKS!
#docker run -d --name browserless -p 3077:3000 ghcr.io/browserless/chromium