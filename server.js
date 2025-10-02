const express = require('express');
const cors = require('cors');
const Parser = require('rss-parser');
const path = require('path');

const app = express();
const parser = new Parser({
  timeout: 10000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    'Accept': 'application/rss+xml, application/xml, text/xml, */*'
  },
  customFields: {
    item: [
      ['media:group', 'mediaGroup'],
      ['media:content', 'media:content', {keepArray: true}],
      ['media:thumbnail', 'media:thumbnail', {keepArray: true}],
      ['content:encoded', 'content:encoded'],
      ['enclosure', 'enclosure'],
      ['description', 'description']
    ]
  }
});

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// News sources with their RSS feeds
const newsSources = {
  'bbc': {
    name: 'BBC News',
    feeds: [
      { category: 'Top Stories', url: 'http://feeds.bbci.co.uk/news/rss.xml' },
      { category: 'World', url: 'http://feeds.bbci.co.uk/news/world/rss.xml' },
      { category: 'Technology', url: 'http://feeds.bbci.co.uk/news/technology/rss.xml' }
    ]
  },
  'cnn': {
    name: 'CNN',
    feeds: [
      { category: 'Top Stories', url: 'http://rss.cnn.com/rss/cnn_topstories.rss' },
      { category: 'World', url: 'http://rss.cnn.com/rss/cnn_world.rss' },
      { category: 'Technology', url: 'http://rss.cnn.com/rss/cnn_tech.rss' }
    ]
  },
  'guardian': {
    name: 'The Guardian',
    feeds: [
      { category: 'Top Stories', url: 'https://www.theguardian.com/world/rss' },
      { category: 'Technology', url: 'https://www.theguardian.com/technology/rss' },
      { category: 'Business', url: 'https://www.theguardian.com/business/rss' }
    ]
  },
  'abcnews': {
    name: 'ABC News',
    feeds: [
      { category: 'Top Stories', url: 'https://abcnews.go.com/abcnews/topstories' },
      { category: 'World', url: 'https://abcnews.go.com/abcnews/internationalheadlines' },
      { category: 'Technology', url: 'https://abcnews.go.com/abcnews/technologyheadlines' },
      { category: 'Business', url: 'https://abcnews.go.com/abcnews/moneyheadlines' }
    ]
  },
  'npr': {
    name: 'NPR',
    feeds: [
      { category: 'Top Stories', url: 'https://feeds.npr.org/1001/rss.xml' },
      { category: 'Technology', url: 'https://feeds.npr.org/1019/rss.xml' },
      { category: 'Business', url: 'https://feeds.npr.org/1006/rss.xml' }
    ]
  },
  'aljazeera': {
    name: 'Al Jazeera',
    feeds: [
      { category: 'Top Stories', url: 'https://www.aljazeera.com/xml/rss/all.xml' }
    ]
  },
  'techcrunch': {
    name: 'TechCrunch',
    feeds: [
      { category: 'Technology', url: 'https://techcrunch.com/feed/' }
    ]
  },
  'hackernews': {
    name: 'Hacker News',
    feeds: [
      { category: 'Technology', url: 'https://hnrss.org/frontpage' }
    ]
  },
  'cbc': {
    name: 'CBC News',
    feeds: [
      { category: 'Top Stories', url: 'https://www.cbc.ca/webfeed/rss/rss-topstories' },
      { category: 'World', url: 'https://www.cbc.ca/webfeed/rss/rss-world' },
      { category: 'Canada', url: 'https://www.cbc.ca/webfeed/rss/rss-canada' },
      { category: 'Technology', url: 'https://www.cbc.ca/webfeed/rss/rss-technology' }
    ]
  },
  'foxnews': {
    name: 'Fox News',
    feeds: [
      { category: 'Top Stories', url: 'https://moxie.foxnews.com/google-publisher/latest.xml' },
      { category: 'World', url: 'https://moxie.foxnews.com/google-publisher/world.xml' },
      { category: 'Politics', url: 'https://moxie.foxnews.com/google-publisher/politics.xml' },
      { category: 'Technology', url: 'https://moxie.foxnews.com/google-publisher/tech.xml' }
    ]
  },
  'globalnews': {
    name: 'Global News',
    feeds: [
      { category: 'Top Stories', url: 'https://globalnews.ca/feed/' },
      { category: 'Canada', url: 'https://globalnews.ca/canada/feed/' },
      { category: 'World', url: 'https://globalnews.ca/world/feed/' },
      { category: 'Politics', url: 'https://globalnews.ca/politics/feed/' }
    ]
  }
};

// Helper function to extract image from RSS item
function extractImage(item) {
  // Try enclosure (most common for RSS feeds)
  if (item.enclosure && item.enclosure.url) {
    return item.enclosure.url;
  }
  
  // Try media:group (CNN uses this structure)
  if (item.mediaGroup && item.mediaGroup['media:content']) {
    const mediaContentArray = item.mediaGroup['media:content'];
    if (Array.isArray(mediaContentArray) && mediaContentArray.length > 0) {
      const firstMedia = mediaContentArray[0];
      if (firstMedia && firstMedia.$ && firstMedia.$.url) {
        return firstMedia.$.url;
      }
    } else if (mediaContentArray && mediaContentArray.$ && mediaContentArray.$.url) {
      return mediaContentArray.$.url;
    }
  }
  
  // Try media:content (handle both single object and array)
  if (item['media:content']) {
    const mediaContent = Array.isArray(item['media:content']) ? item['media:content'][0] : item['media:content'];
    if (mediaContent && mediaContent.$ && mediaContent.$.url) {
      return mediaContent.$.url;
    }
  }
  
  // Try media:thumbnail (handle both single object and array)
  if (item['media:thumbnail']) {
    const mediaThumbnail = Array.isArray(item['media:thumbnail']) ? item['media:thumbnail'][0] : item['media:thumbnail'];
    if (mediaThumbnail && mediaThumbnail.$ && mediaThumbnail.$.url) {
      return mediaThumbnail.$.url;
    }
  }
  
  // Try media object
  if (item.media && item.media.$ && item.media.$.url) {
    return item.media.$.url;
  }
  
  // Try thumbnail
  if (item.thumbnail && item.thumbnail.$ && item.thumbnail.$.url) {
    return item.thumbnail.$.url;
  }
  
  // Try to find image in content:encoded (WordPress feeds)
  if (item['content:encoded']) {
    const imgMatch = item['content:encoded'].match(/<img[^>]+src=["']([^"'>]+)["']/i);
    if (imgMatch) return imgMatch[1];
  }
  
  // Try to find image in content
  if (item.content) {
    const imgMatch = item.content.match(/<img[^>]+src=["']([^"'>]+)["']/i);
    if (imgMatch) return imgMatch[1];
  }
  
  // Try to find image in description
  if (item.description) {
    const imgMatch = item.description.match(/<img[^>]+src=["']([^"'>]+)["']/i);
    if (imgMatch) return imgMatch[1];
  }
  
  // Try contentSnippet as last resort (some feeds embed images here)
  if (item.contentSnippet && item.contentSnippet.includes('http')) {
    const urlMatch = item.contentSnippet.match(/https?:\/\/[^\s]+\.(jpg|jpeg|png|gif|webp)/i);
    if (urlMatch) return urlMatch[0];
  }
  
  return null;
}

// Get all available sources
app.get('/api/sources', (req, res) => {
  const sources = Object.entries(newsSources).map(([id, data]) => ({
    id,
    name: data.name,
    categories: data.feeds.map(f => f.category)
  }));
  res.json(sources);
});

// Get news from a specific source
app.get('/api/news/:source', async (req, res) => {
  const { source } = req.params;
  const { category } = req.query;
  
  if (!newsSources[source]) {
    return res.status(404).json({ error: 'Source not found' });
  }

  try {
    const sourceData = newsSources[source];
    let feedsToFetch = sourceData.feeds;
    
    // Filter by category if specified
    if (category) {
      feedsToFetch = feedsToFetch.filter(f => f.category === category);
    }

    const allArticles = [];
    
    // Fetch all feeds for this source
    for (const feed of feedsToFetch) {
      try {
        const feedData = await parser.parseURL(feed.url);
        const articles = feedData.items.slice(0, 10).map(item => ({
          title: item.title,
          description: item.contentSnippet || item.description || '',
          link: item.link,
          pubDate: item.pubDate || item.isoDate,
          source: sourceData.name,
          category: feed.category,
          image: extractImage(item)
        }));
        allArticles.push(...articles);
      } catch (error) {
        console.error(`Error fetching ${feed.url}:`, error.message);
      }
    }

    // Sort by date (newest first)
    allArticles.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
    
    res.json(allArticles);
  } catch (error) {
    console.error('Error fetching news:', error);
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});

// Get news from all sources
app.get('/api/news', async (req, res) => {
  const { limit = 50 } = req.query;
  
  try {
    const allArticles = [];
    
    // Fetch from all sources
    for (const [sourceId, sourceData] of Object.entries(newsSources)) {
      for (const feed of sourceData.feeds) {
        try {
          const feedData = await parser.parseURL(feed.url);
          const articles = feedData.items.slice(0, 5).map(item => ({
            title: item.title,
            description: item.contentSnippet || item.description || '',
            link: item.link,
            pubDate: item.pubDate || item.isoDate,
            source: sourceData.name,
            category: feed.category,
            image: extractImage(item)
          }));
          allArticles.push(...articles);
        } catch (error) {
          console.error(`Error fetching ${feed.url}:`, error.message);
        }
      }
    }

    // Sort by date (newest first) and limit
    allArticles.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
    const limitedArticles = allArticles.slice(0, parseInt(limit));
    
    res.json(limitedArticles);
  } catch (error) {
    console.error('Error fetching news:', error);
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`3eeKeeper News Aggregator server running on http://localhost:${PORT}`);
});
