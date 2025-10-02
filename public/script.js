// API Base URL
const API_BASE = '/api';

// State
let currentSource = 'all';
let currentCategory = 'all';
let availableSources = [];

// DOM Elements
const newsGrid = document.getElementById('newsGrid');
const loadingIndicator = document.getElementById('loadingIndicator');
const errorMessage = document.getElementById('errorMessage');
const sourceFilter = document.getElementById('sourceFilter');
const categoryFilter = document.getElementById('categoryFilter');
const refreshBtn = document.getElementById('refreshBtn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadSources();
    loadNews();
    
    // Event listeners
    sourceFilter.addEventListener('change', handleSourceChange);
    categoryFilter.addEventListener('change', handleCategoryChange);
    refreshBtn.addEventListener('click', handleRefresh);
});

// Load available sources
async function loadSources() {
    try {
        const response = await fetch(`${API_BASE}/sources`);
        availableSources = await response.json();
        
        // Populate source filter
        availableSources.forEach(source => {
            const option = document.createElement('option');
            option.value = source.id;
            option.textContent = source.name;
            sourceFilter.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading sources:', error);
    }
}

// Load news
async function loadNews() {
    showLoading();
    hideError();
    
    try {
        let url = `${API_BASE}/news`;
        
        if (currentSource !== 'all') {
            url = `${API_BASE}/news/${currentSource}`;
            if (currentCategory !== 'all') {
                url += `?category=${encodeURIComponent(currentCategory)}`;
            }
        }
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Failed to fetch news');
        }
        
        const articles = await response.json();
        
        hideLoading();
        displayNews(articles);
    } catch (error) {
        console.error('Error loading news:', error);
        hideLoading();
        showError();
    }
}

// Display news articles
function displayNews(articles) {
    newsGrid.innerHTML = '';
    
    if (articles.length === 0) {
        newsGrid.innerHTML = `
            <div class="no-results">
                <h2>No articles found</h2>
                <p>Try selecting a different source or category.</p>
            </div>
        `;
        return;
    }
    
    articles.forEach(article => {
        const card = createNewsCard(article);
        newsGrid.appendChild(card);
    });
}

// Create news card element
function createNewsCard(article) {
    const card = document.createElement('article');
    card.className = 'news-card';
    card.onclick = () => window.open(article.link, '_blank');
    
    const imageUrl = article.image || 'https://via.placeholder.com/400x200?text=No+Image';
    const pubDate = article.pubDate ? new Date(article.pubDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }) : 'Date unknown';
    
    // Truncate description
    const description = article.description.length > 150 
        ? article.description.substring(0, 150) + '...'
        : article.description;
    
    card.innerHTML = `
        <img src="${imageUrl}" alt="${article.title}" class="news-card-image" onerror="this.src='https://via.placeholder.com/400x200?text=No+Image'">
        <div class="news-card-content">
            <div class="news-meta">
                <span class="news-source">${article.source}</span>
                <span class="news-category">${article.category}</span>
            </div>
            <h2 class="news-title">${article.title}</h2>
            <p class="news-description">${description}</p>
            <time class="news-date">${pubDate}</time>
        </div>
    `;
    
    return card;
}

// Event handlers
function handleSourceChange(e) {
    currentSource = e.target.value;
    loadNews();
}

function handleCategoryChange(e) {
    currentCategory = e.target.value;
    loadNews();
}

function handleRefresh() {
    refreshBtn.classList.add('spinning');
    loadNews().finally(() => {
        setTimeout(() => {
            refreshBtn.classList.remove('spinning');
        }, 1000);
    });
}

// UI helpers
function showLoading() {
    loadingIndicator.style.display = 'block';
    newsGrid.style.display = 'none';
}

function hideLoading() {
    loadingIndicator.style.display = 'none';
    newsGrid.style.display = 'grid';
}

function showError() {
    errorMessage.style.display = 'block';
    newsGrid.style.display = 'none';
}

function hideError() {
    errorMessage.style.display = 'none';
}

// Auto-refresh every 5 minutes
setInterval(() => {
    loadNews();
}, 5 * 60 * 1000);
