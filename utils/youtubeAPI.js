// src/utils/youtubeApi.js
const YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY; // ajusta ao teu setup

const YOUTUBE_SEARCH_URL = 'https://www.googleapis.com/youtube/v3/search';

export async function searchRecipeVideo(recipeName, maxResults = 1) {
  if (!YOUTUBE_API_KEY) {
    console.error('YouTube API key em falta');
    return null;
  }

  const query = `${recipeName} recipe`;

  const params = new URLSearchParams({
    key: YOUTUBE_API_KEY,
    part: 'snippet',
    q: query,
    type: 'video',
    maxResults: String(maxResults),
  });

  const res = await fetch(`${YOUTUBE_SEARCH_URL}?${params.toString()}`);

  if (!res.ok) {
    console.error('Erro na YouTube API', await res.text());
    return null;
  }

  const data = await res.json();

  if (!data.items || data.items.length === 0) {
    return null;
  }

  const first = data.items[0];
  return {
    videoId: first.id.videoId,
    title: first.snippet.title,
    thumbnail: first.snippet.thumbnails?.medium?.url,
    channelTitle: first.snippet.channelTitle,
  };
}
