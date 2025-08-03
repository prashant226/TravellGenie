import { createApi } from 'unsplash-js';

// Initialize Unsplash API
const unsplash = createApi({
  accessKey: process.env.UNSPLASH_ACCESS_KEY!,
});

export interface UnsplashImage {
  id: string;
  url: string;
  alt: string;
  photographer: string;
}

// Cache for storing fetched images to reduce API calls
const imageCache = new Map<string, UnsplashImage[]>();
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

export async function getActivityImage(activityName: string, activityType: string, location?: string): Promise<UnsplashImage | null> {
  try {
    // Create search query based on activity and location
    const searchQuery = buildSearchQuery(activityName, activityType, location);
    const cacheKey = searchQuery;

    // Check cache first
    if (imageCache.has(cacheKey)) {
      const cachedImages = imageCache.get(cacheKey)!;
      if (cachedImages.length > 0) {
        // Return random image from cache
        return cachedImages[Math.floor(Math.random() * cachedImages.length)];
      }
    }

    // Fetch from Unsplash API
    const result = await unsplash.search.getPhotos({
      query: searchQuery,
      page: 1,
      perPage: 10,
      orientation: 'landscape',
    });

    if (result.errors) {
      console.error('Unsplash API errors:', result.errors);
      return null;
    }

    if (!result.response?.results?.length) {
      return null;
    }

    // Process and cache results
    const images: UnsplashImage[] = result.response.results.map((photo: any) => ({
      id: photo.id,
      url: photo.urls.regular,
      alt: photo.alt_description || activityName,
      photographer: photo.user.name,
    }));

    // Cache the results
    imageCache.set(cacheKey, images);
    
    // Clean up old cache entries periodically
    setTimeout(() => {
      imageCache.delete(cacheKey);
    }, CACHE_DURATION);

    // Return random image
    return images[Math.floor(Math.random() * images.length)];

  } catch (error) {
    console.error('Error fetching image from Unsplash:', error);
    return null;
  }
}

function buildSearchQuery(activityName: string, activityType: string, location?: string): string {
  const name = activityName.toLowerCase();
  const type = activityType.toLowerCase();
  
  // Build contextual search terms
  let searchTerms: string[] = [];

  // Add location context
  if (location) {
    const loc = location.toLowerCase();
    if (loc.includes('bangalore') || loc.includes('bengaluru')) {
      searchTerms.push('bangalore');
    } else if (loc.includes('india')) {
      searchTerms.push('india');
    }
  }

  // Food and restaurants
  if (type.includes('breakfast') || type.includes('lunch') || type.includes('dinner') || 
      name.includes('restaurant') || name.includes('food') || name.includes('cafe') ||
      name.includes('dosa') || name.includes('idli') || name.includes('biryani')) {
    if (name.includes('dosa') || name.includes('idli') || name.includes('south indian')) {
      searchTerms.push('south indian food', 'dosa', 'indian cuisine');
    } else if (name.includes('biryani')) {
      searchTerms.push('biryani', 'indian food');
    } else {
      searchTerms.push('restaurant food', 'indian cuisine', 'dining');
    }
  }
  
  // Temples and heritage
  else if (name.includes('temple') || name.includes('heritage') || name.includes('palace') ||
           name.includes('fort') || name.includes('mosque') || name.includes('church')) {
    if (location?.toLowerCase().includes('bangalore')) {
      searchTerms.push('bangalore temple', 'indian temple', 'south indian architecture');
    } else {
      searchTerms.push('indian temple', 'heritage architecture', 'ancient temple');
    }
  }
  
  // Nature and hills
  else if (name.includes('hills') || name.includes('nature') || name.includes('garden') ||
           name.includes('park') || name.includes('lake') || name.includes('nandi')) {
    if (name.includes('nandi')) {
      searchTerms.push('nandi hills bangalore', 'hill station', 'sunrise hills');
    } else if (name.includes('lalbagh') || name.includes('cubbon')) {
      searchTerms.push('bangalore gardens', 'botanical garden', 'urban park');
    } else {
      searchTerms.push('nature park', 'garden', 'landscape');
    }
  }
  
  // Travel and transportation
  else if (type.includes('travel') || name.includes('travel') || name.includes('journey')) {
    searchTerms.push('travel india', 'road trip', 'journey');
  }
  
  // Museums and culture
  else if (name.includes('museum') || name.includes('gallery') || name.includes('art')) {
    searchTerms.push('museum', 'art gallery', 'cultural exhibition');
  }
  
  // Shopping
  else if (name.includes('shop') || name.includes('market') || name.includes('mall')) {
    searchTerms.push('indian market', 'shopping', 'bazaar');
  }
  
  // Default fallback
  else {
    searchTerms.push('india tourism', 'travel destination');
  }

  // Join search terms
  return searchTerms.slice(0, 3).join(' '); // Limit to 3 terms for better results
}

// Batch fetch images for multiple activities
export async function getActivityImages(activities: Array<{ name: string; type: string }>, location?: string): Promise<Map<string, UnsplashImage>> {
  const imageMap = new Map<string, UnsplashImage>();
  
  // Process activities in batches to avoid rate limiting
  const batchSize = 5;
  for (let i = 0; i < activities.length; i += batchSize) {
    const batch = activities.slice(i, i + batchSize);
    
    const promises = batch.map(async (activity) => {
      const key = `${activity.name}-${activity.type}`;
      const image = await getActivityImage(activity.name, activity.type, location);
      if (image) {
        imageMap.set(key, image);
      }
    });
    
    await Promise.all(promises);
    
    // Small delay between batches to respect rate limits
    if (i + batchSize < activities.length) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  
  return imageMap;
}