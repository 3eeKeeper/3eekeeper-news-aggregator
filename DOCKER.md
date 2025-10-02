# Docker Deployment Guide for 3eeKeeper News Aggregator

## Quick Start

### Using Docker Compose (Easiest)
```bash
docker-compose up -d
```

### Using PowerShell Script (Windows)
```powershell
.\docker-run.ps1
```

## Manual Docker Commands

### Build the Image
```bash
docker build -t 3eekeeper-news-aggregator .
```

### Run the Container
```bash
docker run -d \
  -p 3000:3000 \
  --name news-aggregator \
  --restart unless-stopped \
  3eekeeper-news-aggregator
```

### View Logs
```bash
docker logs -f news-aggregator
```

### Stop the Container
```bash
docker stop news-aggregator
```

### Remove the Container
```bash
docker rm news-aggregator
```

### Restart the Container
```bash
docker restart news-aggregator
```

## Docker Compose Commands

### Start Services
```bash
docker-compose up -d
```

### View Logs
```bash
docker-compose logs -f
```

### Stop Services
```bash
docker-compose down
```

### Rebuild and Restart
```bash
docker-compose up -d --build
```

### Check Status
```bash
docker-compose ps
```

## Deployment to Production

### 1. Using Docker Hub

**Push to Docker Hub:**
```bash
# Tag the image
docker tag 3eekeeper-news-aggregator yourusername/3eekeeper-news-aggregator:latest

# Login to Docker Hub
docker login

# Push the image
docker push yourusername/3eekeeper-news-aggregator:latest
```

**Deploy on Production Server:**
```bash
# Pull the image
docker pull yourusername/3eekeeper-news-aggregator:latest

# Run the container
docker run -d \
  -p 80:3000 \
  --name news-aggregator \
  --restart unless-stopped \
  yourusername/3eekeeper-news-aggregator:latest
```

### 2. Using Docker Swarm

```bash
# Initialize swarm
docker swarm init

# Deploy stack
docker stack deploy -c docker-compose.yml news-stack

# Check services
docker service ls

# Scale the service
docker service scale news-stack_news-aggregator=3
```

### 3. Using Kubernetes

Create `deployment.yaml`:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: 3eekeeper-news-aggregator
spec:
  replicas: 2
  selector:
    matchLabels:
      app: news-aggregator
  template:
    metadata:
      labels:
        app: news-aggregator
    spec:
      containers:
      - name: news-aggregator
        image: 3eekeeper-news-aggregator:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
---
apiVersion: v1
kind: Service
metadata:
  name: news-aggregator-service
spec:
  selector:
    app: news-aggregator
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3000
  type: LoadBalancer
```

Deploy:
```bash
kubectl apply -f deployment.yaml
```

## Environment Variables

You can customize the application using environment variables:

```bash
docker run -d \
  -p 3000:3000 \
  -e PORT=3000 \
  -e NODE_ENV=production \
  --name news-aggregator \
  3eekeeper-news-aggregator
```

## Troubleshooting

### Check Container Status
```bash
docker ps -a
```

### View Container Logs
```bash
docker logs news-aggregator
```

### Check Health Status
```bash
docker inspect --format='{{.State.Health.Status}}' news-aggregator
```

### Access Container Shell
```bash
docker exec -it news-aggregator sh
```

### View Container Resource Usage
```bash
docker stats news-aggregator
```

## Performance Optimization

### Multi-Stage Build (Already Implemented)
The Dockerfile uses a single-stage build with Alpine Linux for minimal size.

### Resource Limits
```bash
docker run -d \
  -p 3000:3000 \
  --name news-aggregator \
  --memory="512m" \
  --cpus="1.0" \
  3eekeeper-news-aggregator
```

## Security Best Practices

1. ✅ **Non-root user** - Container runs as node user (Alpine default)
2. ✅ **Minimal base image** - Uses Alpine Linux
3. ✅ **Production dependencies only** - `npm install --production`
4. ✅ **Health checks** - Automatic monitoring
5. ✅ **No sensitive data** - No API keys or secrets needed

## Container Information

- **Base Image:** node:18-alpine
- **Image Size:** ~150MB
- **Port:** 3000
- **Health Check:** Every 30 seconds
- **Auto-restart:** Yes (unless-stopped)

## Backup and Restore

The application is stateless (no database), so no backup is needed. Configuration is in code.

## Monitoring

### Docker Stats
```bash
docker stats news-aggregator
```

### Container Logs
```bash
docker logs -f --tail 100 news-aggregator
```

### Health Check
```bash
curl http://localhost:3000/api/sources
```

## Updating the Application

1. Pull latest code
2. Rebuild image: `docker-compose up -d --build`
3. Old container is automatically replaced

## Support

For issues or questions:
- Check logs: `docker logs news-aggregator`
- Check health: `docker inspect news-aggregator`
- Restart: `docker restart news-aggregator`
