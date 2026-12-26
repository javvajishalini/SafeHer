package com.safeher.controller;

import com.safeher.model.SafetyZone;
import com.safeher.service.SafetyZoneService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/safety-zones")
public class SafetyZoneController {

    @Autowired
    private SafetyZoneService safetyZoneService;

    @GetMapping
    public ResponseEntity<List<SafetyZone>> listZones(
            @RequestParam(required = false) String type) {
        return ResponseEntity.ok(safetyZoneService.listZones(type));
    }

    @PostMapping
    public ResponseEntity<SafetyZone> createZone(@RequestBody SafetyZone zone) {
        return new ResponseEntity<>(safetyZoneService.createZone(zone), HttpStatus.CREATED);
    }

    @GetMapping("/check")
    public ResponseEntity<Map<String, Object>> checkProximity(
            @RequestParam double lat,
            @RequestParam double lng) {
        return ResponseEntity.ok(safetyZoneService.checkProximity(lat, lng));
    }

    @GetMapping("/route-score")
    public ResponseEntity<Map<String, Object>> scoreRoute(
            @RequestParam double startLat,
            @RequestParam double startLng,
            @RequestParam double destLat,
            @RequestParam double destLng) {
        return ResponseEntity.ok(safetyZoneService.scoreRoute(startLat, startLng, destLat, destLng));
    }
}

