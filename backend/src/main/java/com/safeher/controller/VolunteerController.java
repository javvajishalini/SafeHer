package com.safeher.controller;

import com.safeher.model.EmergencyChecklistItem;
import com.safeher.model.Notification;
import com.safeher.model.VolunteerResponder;
import com.safeher.repository.EmergencyChecklistRepository;
import com.safeher.repository.NotificationRepository;
import com.safeher.repository.VolunteerResponderRepository;
import com.safeher.security.UserDetailsImpl;
import com.safeher.service.SafetyZoneService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/api/volunteers")
public class VolunteerController {

    @Autowired private VolunteerResponderRepository responderRepository;
    @Autowired private EmergencyChecklistRepository checklistRepository;
    @Autowired private NotificationRepository notificationRepository;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listResponders(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng) {

        List<VolunteerResponder> raw = (type != null && !type.isBlank() && !"ALL".equalsIgnoreCase(type))
                ? responderRepository.findByResponderTypeOrderByFullNameAsc(type.toUpperCase())
                : responderRepository.findAllByOrderByResponderTypeAscFullNameAsc();

        List<Map<String, Object>> result = new ArrayList<>();
        for (VolunteerResponder r : raw) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", r.getId());
            item.put("fullName", r.getFullName());
            item.put("responderType", r.getResponderType());
            item.put("city", r.getCity());
            item.put("area", r.getArea());
            item.put("latitude", r.getLatitude());
            item.put("longitude", r.getLongitude());
            item.put("phoneNumber", r.getPhoneNumber());
            item.put("email", r.getEmail());
            item.put("badgeNumber", r.getBadgeNumber());
            item.put("available", r.isAvailable());
            item.put("verified", r.isVerified());
            item.put("operatingHours", r.getOperatingHours());
            item.put("notes", r.getNotes());
            if (lat != null && lng != null) {
                double distMeters = SafetyZoneService.haversineMeters(lat, lng, r.getLatitude(), r.getLongitude());
                item.put("distanceKm", Math.round((distMeters / 1000.0) * 10.0) / 10.0);
            }
            result.add(item);
        }

        if (lat != null && lng != null) {
            result.sort(Comparator.comparingDouble(m -> ((Number) m.get("distanceKm")).doubleValue()));
        }
        return ResponseEntity.ok(result);
    }

    @PostMapping("/register")
    public ResponseEntity<VolunteerResponder> registerResponder(@RequestBody VolunteerResponder responder) {
        if (responder.getFullName() == null || responder.getFullName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Responder name is required");
        }
        if (responder.getLatitude() == null || responder.getLongitude() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Responder coordinates are required");
        }
        responder.setResponderType(responder.getResponderType() != null
                ? responder.getResponderType().toUpperCase()
                : "VERIFIED_VOLUNTEER");
        responder.setVerified(true);
        responder.setAvailable(true);
        return new ResponseEntity<>(responderRepository.save(responder), HttpStatus.CREATED);
    }

    @PostMapping("/dispatch")
    public ResponseEntity<Map<String, Object>> dispatchHelpPing(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestBody Map<String, Object> body) {
        Long responderId = body.get("responderId") != null ? ((Number) body.get("responderId")).longValue() : null;
        if (responderId == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "responderId is required");
        }

        VolunteerResponder responder = responderRepository.findById(responderId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Responder not found"));

        Double lat = body.get("latitude") != null ? ((Number) body.get("latitude")).doubleValue() : null;
        Double lng = body.get("longitude") != null ? ((Number) body.get("longitude")).doubleValue() : null;
        String customNote = body.get("message") != null ? String.valueOf(body.get("message")) : "Distress assistance ping requested.";

        Notification n = new Notification();
        n.setUserId(userDetails.getId());
        n.setType("COMMUNITY_PING");
        n.setTitle("Community Support Ping -> " + responder.getFullName());
        n.setMessage(customNote + (lat != null && lng != null
                ? " Location: https://www.google.com/maps?q=" + lat + "," + lng
                : ""));
        n.setRecipient(responder.getPhoneNumber() != null ? responder.getPhoneNumber() : responder.getEmail());
        n.setProvider("SafeHer Community Dispatch");
        n.setStatus("SENT");
        n.setSentAt(Instant.now());
        Notification saved = notificationRepository.save(n);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("status", "DISPATCHED");
        res.put("notificationId", saved.getId());
        res.put("responderName", responder.getFullName());
        res.put("responderType", responder.getResponderType());
        res.put("phoneNumber", responder.getPhoneNumber());
        res.put("dispatchedAt", saved.getSentAt());
        res.put("message", "Distress assistance ping logged and dispatched to " + responder.getFullName());
        return ResponseEntity.ok(res);
    }

    @GetMapping("/checklists")
    public ResponseEntity<List<EmergencyChecklistItem>> getChecklists(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        List<EmergencyChecklistItem> items = checklistRepository.findByUserIdOrderByIdAsc(userDetails.getId());
        if (items.isEmpty()) {
            List<EmergencyChecklistItem> defaults = List.of(
                    buildChecklist(userDetails.getId(), "Verify at least 2 primary emergency contacts have current numbers", "Contacts"),
                    buildChecklist(userDetails.getId(), "Test Voice SOS trigger ('Help SafeHer') & microphone permissions", "SOS Readiness"),
                    buildChecklist(userDetails.getId(), "Enable High-Accuracy GPS & keep power bank above 30% before night travel", "Transit"),
                    buildChecklist(userDetails.getId(), "Pin your Guardian Reverse Tracking link before boarding cabs", "Smart Journey"),
                    buildChecklist(userDetails.getId(), "Locate the nearest 24x7 Safe Business & Institutional Security gate", "Safety Zones")
            );
            items = checklistRepository.saveAll(defaults);
        }
        return ResponseEntity.ok(items);
    }

    @PostMapping("/checklists")
    public ResponseEntity<EmergencyChecklistItem> addChecklistItem(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestBody Map<String, String> body) {
        String title = body.get("title");
        if (title == null || title.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Checklist item title is required");
        }
        String category = body.getOrDefault("category", "Readiness");
        EmergencyChecklistItem item = buildChecklist(userDetails.getId(), title.trim(), category.trim());
        return new ResponseEntity<>(checklistRepository.save(item), HttpStatus.CREATED);
    }

    @PatchMapping("/checklists/{id}/toggle")
    public ResponseEntity<EmergencyChecklistItem> toggleChecklistItem(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        EmergencyChecklistItem item = checklistRepository.findByIdAndUserId(id, userDetails.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Checklist item not found"));
        item.setCompleted(!item.isCompleted());
        return ResponseEntity.ok(checklistRepository.save(item));
    }

    private EmergencyChecklistItem buildChecklist(Long userId, String title, String category) {
        EmergencyChecklistItem item = new EmergencyChecklistItem();
        item.setUserId(userId);
        item.setTitle(title);
        item.setCategory(category);
        item.setCompleted(false);
        return item;
    }
}

