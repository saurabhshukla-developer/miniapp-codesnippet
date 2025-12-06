# Deployment Guide

This guide covers deploying the CodeSnippet application using Docker.

## Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+
- At least 2GB of available RAM
- At least 5GB of available disk space

## Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd codesnippet
   ```

2. **Create environment file (optional)**
   ```bash
   # Create .env file in the root directory
   cat > .env << EOF
   JWT_SECRET=your_secure_random_secret_key_here
   OPENAI_API_KEY=your_openai_api_key_here
   CORS_ORIGIN=http://localhost
   FRONTEND_URL=http://localhost
   EOF
   ```

3. **Start all services**
   ```bash
   docker-compose up -d
   ```

4. **Verify services are running**
   ```bash
   docker-compose ps
   ```

5. **Access the application**
   - Frontend: http://localhost
   - Backend API: http://localhost:5000
   - Health Check: http://localhost:5000/api/health

## Environment Variables

### Required Variables

- `JWT_SECRET`: Secret key for JWT token signing (change in production!)

### Optional Variables

- `OPENAI_API_KEY`: OpenAI API key for AI features (optional)
- `CORS_ORIGIN`: CORS origin for backend (default: `*`)
- `FRONTEND_URL`: Frontend URL for CORS (default: `http://localhost`)

## Production Deployment

### 1. Update Environment Variables

Create a `.env` file with secure values:

```env
JWT_SECRET=<generate-a-secure-random-string>
OPENAI_API_KEY=<your-openai-api-key>
CORS_ORIGIN=https://your-domain.com
FRONTEND_URL=https://your-domain.com
```

**Generate a secure JWT secret:**
```bash
openssl rand -base64 32
```

### 2. Use External MongoDB (Optional)

If you want to use MongoDB Atlas or an external MongoDB instance:

1. Update `MONGODB_URI` in docker-compose.yml or use environment variable:
   ```yaml
   environment:
     - MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/codesnippet
   ```

2. Remove the MongoDB service from docker-compose.yml

### 3. Configure Reverse Proxy (Recommended)

For production, use a reverse proxy like Nginx or Traefik:

**Example Nginx configuration:**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /api {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### 4. Enable HTTPS

Use Let's Encrypt with Certbot or your preferred SSL certificate provider.

### 5. Set Resource Limits

Update docker-compose.yml to add resource limits:

```yaml
services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 512M
        reservations:
          cpus: '0.5'
          memory: 256M
```

## Maintenance

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb
```

### Restart Services

```bash
# Restart all services
docker-compose restart

# Restart specific service
docker-compose restart backend
```

### Update Application

```bash
# Pull latest code
git pull

# Rebuild and restart
docker-compose up -d --build
```

### Backup MongoDB

```bash
# Create backup
docker exec codesnippet-mongodb mongodump --out /data/backup

# Copy backup from container
docker cp codesnippet-mongodb:/data/backup ./backup
```

### Restore MongoDB

```bash
# Copy backup to container
docker cp ./backup codesnippet-mongodb:/data/backup

# Restore
docker exec codesnippet-mongodb mongorestore /data/backup
```

## Troubleshooting

### Services won't start

1. Check logs: `docker-compose logs`
2. Verify ports are not in use: `netstat -tulpn | grep -E ':(80|5000|27017)'`
3. Check disk space: `df -h`
4. Verify Docker is running: `docker ps`

### MongoDB connection issues

1. Check MongoDB is healthy: `docker-compose ps mongodb`
2. Check MongoDB logs: `docker-compose logs mongodb`
3. Verify connection string in backend logs

### Frontend can't connect to backend

1. Check backend is running: `curl http://localhost:5000/api/health`
2. Verify CORS settings in backend
3. Check nginx configuration in frontend container

### Out of memory

1. Increase Docker memory limit
2. Add resource limits to docker-compose.yml
3. Consider using external MongoDB

## Scaling

### Horizontal Scaling

To scale backend services:

```bash
docker-compose up -d --scale backend=3
```

Note: You'll need a load balancer in front of multiple backend instances.

### Database Scaling

For production, consider:
- MongoDB Atlas (managed MongoDB)
- MongoDB Replica Set
- Database connection pooling

## Security Checklist

- [ ] Change default JWT_SECRET
- [ ] Use strong passwords for MongoDB (if using authentication)
- [ ] Enable HTTPS
- [ ] Configure firewall rules
- [ ] Set up regular backups
- [ ] Monitor logs for suspicious activity
- [ ] Keep Docker images updated
- [ ] Use non-root user in containers (future enhancement)
- [ ] Limit CORS origins to specific domains

## Monitoring

### Health Checks

All services include health checks:
- Backend: `http://localhost:5000/api/health`
- Frontend: `http://localhost/`
- MongoDB: Automatic via docker-compose

### Monitoring Tools

Consider integrating:
- Prometheus + Grafana
- ELK Stack (Elasticsearch, Logstash, Kibana)
- Docker stats: `docker stats`

