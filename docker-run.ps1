# Docker Build and Run Script for 3eeKeeper News Aggregator
# PowerShell script for Windows

Write-Host "🐳 Building 3eeKeeper News Aggregator Docker Image..." -ForegroundColor Cyan

# Build the Docker image
docker build -t 3eekeeper-news-aggregator .

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Docker image built successfully!" -ForegroundColor Green
    
    # Check if container is already running
    $existingContainer = docker ps -a -q -f name=news-aggregator
    
    if ($existingContainer) {
        Write-Host "⚠️  Stopping and removing existing container..." -ForegroundColor Yellow
        docker stop news-aggregator
        docker rm news-aggregator
    }
    
    Write-Host "🚀 Starting container..." -ForegroundColor Cyan
    docker run -d `
        -p 3000:3000 `
        --name news-aggregator `
        --restart unless-stopped `
        3eekeeper-news-aggregator
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Container started successfully!" -ForegroundColor Green
        Write-Host "📰 Access the application at: http://localhost:3000" -ForegroundColor Green
        Write-Host ""
        Write-Host "Useful commands:" -ForegroundColor Yellow
        Write-Host "  View logs:    docker logs -f news-aggregator" -ForegroundColor White
        Write-Host "  Stop:         docker stop news-aggregator" -ForegroundColor White
        Write-Host "  Restart:      docker restart news-aggregator" -ForegroundColor White
        Write-Host "  Remove:       docker rm -f news-aggregator" -ForegroundColor White
    } else {
        Write-Host "❌ Failed to start container" -ForegroundColor Red
    }
} else {
    Write-Host "❌ Failed to build Docker image" -ForegroundColor Red
}
