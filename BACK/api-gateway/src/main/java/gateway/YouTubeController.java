package gateway;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/youtube")
public class YouTubeController {

    @Autowired
    private YouTubeService youTubeService;

    @GetMapping("/search")
    public ResponseEntity<?> searchTracks(
            @RequestParam("q") String query,
            @RequestParam(value = "maxResults", defaultValue = "8") int maxResults) {
        try {
            List<Map<String, Object>> results = youTubeService.searchTracks(query, maxResults);
            return ResponseEntity.ok(Map.of("items", results));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/trending")
    public ResponseEntity<?> fetchTrending(
            @RequestParam("regionCodes") List<String> regionCodes,
            @RequestParam(value = "maxResults", defaultValue = "20") int maxResults) {
        try {
            List<Map<String, Object>> results = youTubeService.fetchTrending(regionCodes, maxResults);
            return ResponseEntity.ok(Map.of("items", results));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }
}
