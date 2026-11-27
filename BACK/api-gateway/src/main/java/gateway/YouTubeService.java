package gateway;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class YouTubeService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${youtube.api.key}")
    private String apiKey;

    private static final String YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search";
    private static final String YOUTUBE_VIDEOS_URL = "https://www.googleapis.com/youtube/v3/videos";

    public YouTubeService() {
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
    }

    /**
     * Search for music tracks on YouTube.
     */
    public List<Map<String, Object>> searchTracks(String query, int maxResults) throws Exception {
        String url = String.format(
            "%s?part=snippet&maxResults=%d&type=video&videoCategoryId=10&q=%s&key=%s",
            YOUTUBE_SEARCH_URL, maxResults, java.net.URLEncoder.encode(query, "UTF-8"), apiKey
        );

        try {
            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.GET, null, String.class);
            JsonNode root = objectMapper.readTree(response.getBody());
            JsonNode items = root.get("items");

            List<Map<String, Object>> results = new ArrayList<>();
            if (items != null) {
                for (JsonNode item : items) {
                    JsonNode id = item.get("id");
                    JsonNode snippet = item.get("snippet");
                    if (id == null || snippet == null || id.get("videoId") == null) continue;

                    String thumbnail = null;
                    JsonNode thumbnails = snippet.get("thumbnails");
                    if (thumbnails != null) {
                        JsonNode defaultThumb = thumbnails.get("default");
                        JsonNode mediumThumb = thumbnails.get("medium");
                        if (mediumThumb != null && mediumThumb.get("url") != null) {
                            thumbnail = mediumThumb.get("url").asText();
                        } else if (defaultThumb != null && defaultThumb.get("url") != null) {
                            thumbnail = defaultThumb.get("url").asText();
                        }
                    }

                    results.add(Map.of(
                        "videoId", id.get("videoId").asText(),
                        "title", snippet.get("title").asText(),
                        "channelTitle", snippet.get("channelTitle").asText(),
                        "thumbnail", thumbnail != null ? thumbnail : ""
                    ));
                }
            }
            return results;
        } catch (HttpClientErrorException e) {
            throw new Exception("YouTube API error: " + e.getStatusCode() + " - " + e.getResponseBodyAsString());
        }
    }

    /**
     * Fetch trending music videos for given region codes.
     */
    public List<Map<String, Object>> fetchTrending(List<String> regionCodes, int maxResultsPerRegion) throws Exception {
        // Use a map to deduplicate by videoId, keeping the one with highest viewCount
        java.util.Map<String, Map<String, Object>> merged = new java.util.HashMap<>();

        for (String region : regionCodes) {
            String url = String.format(
                "%s?part=snippet,statistics,contentDetails&chart=mostPopular&videoCategoryId=10&regionCode=%s&maxResults=%d&key=%s",
                YOUTUBE_VIDEOS_URL, region, maxResultsPerRegion, apiKey
            );

            try {
                ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.GET, null, String.class);
                JsonNode root = objectMapper.readTree(response.getBody());
                JsonNode items = root.get("items");

                if (items != null) {
                    for (JsonNode item : items) {
                        String videoId = item.get("id").asText();
                        JsonNode snippet = item.get("snippet");
                        JsonNode statistics = item.get("statistics");
                        JsonNode contentDetails = item.get("contentDetails");

                        if (snippet == null) continue;

                        String thumbnail = null;
                        JsonNode thumbnails = snippet.get("thumbnails");
                        if (thumbnails != null) {
                            JsonNode mediumThumb = thumbnails.get("medium");
                            JsonNode defaultThumb = thumbnails.get("default");
                            if (mediumThumb != null && mediumThumb.get("url") != null) {
                                thumbnail = mediumThumb.get("url").asText();
                            } else if (defaultThumb != null && defaultThumb.get("url") != null) {
                                thumbnail = defaultThumb.get("url").asText();
                            }
                        }

                        long viewCount = 0;
                        if (statistics != null && statistics.get("viewCount") != null) {
                            viewCount = statistics.get("viewCount").asLong();
                        }

                        int durationSeconds = parseIsoDuration(contentDetails != null ? contentDetails.get("duration") : null);

                        Map<String, Object> track = Map.of(
                            "videoId", videoId,
                            "title", snippet.get("title").asText(),
                            "channelTitle", snippet.get("channelTitle").asText(),
                            "thumbnail", thumbnail != null ? thumbnail : "",
                            "viewCount", viewCount,
                            "durationSeconds", durationSeconds,
                            "region", region
                        );

                        // Deduplicate: keep the one with higher viewCount
                        Map<String, Object> existing = merged.get(videoId);
                        if (existing == null || viewCount > (Long) existing.get("viewCount")) {
                            merged.put(videoId, track);
                        }
                    }
                }
            } catch (HttpClientErrorException e) {
                // Skip failed regions
                System.err.println("YouTube API error for region " + region + ": " + e.getMessage());
            }
        }

        // Sort by viewCount descending
        List<Map<String, Object>> result = new ArrayList<>(merged.values());
        result.sort((a, b) -> Long.compare((Long) b.get("viewCount"), (Long) a.get("viewCount")));
        return result;
    }

    private int parseIsoDuration(JsonNode durationNode) {
        if (durationNode == null) return 0;
        String iso = durationNode.asText();
        if (iso == null || iso.isEmpty()) return 0;
        java.util.regex.Matcher matcher = java.util.regex.Pattern.compile("^PT(?:(\\d+)H)?(?:(\\d+)M)?(?:(\\d+)S)?$").matcher(iso);
        if (!matcher.matches()) return 0;
        int h = matcher.group(1) != null ? Integer.parseInt(matcher.group(1)) : 0;
        int m = matcher.group(2) != null ? Integer.parseInt(matcher.group(2)) : 0;
        int s = matcher.group(3) != null ? Integer.parseInt(matcher.group(3)) : 0;
        return h * 3600 + m * 60 + s;
    }
}
