package com.safeher.service;

import com.safeher.model.SafetyZone;
import com.safeher.repository.SafetyZoneRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Provides geofenced Safety Zone proximity alerts and Safe Route Planning scores
 * across Safe Businesses, Police Posts, Institutional Security desks, and Caution Corridors.
 */
@Service
public class SafetyZoneService {

    @Autowired
    private SafetyZoneRepository zoneRepository;

    public List<SafetyZone> listZones(String zoneType) {
        if (zoneType != null && !zoneType.isBlank() && !"ALL".equalsIgnoreCase(zoneType)) {
            return zoneRepository.findByZoneTypeOrderByNameAsc(zoneType.toUpperCase());
        }
        return zoneRepository.findAllByOrderByZoneTypeAscNameAsc();
    }

    public SafetyZone createZone(SafetyZone zone) {
        if (zone.getZoneType() != null) {
            zone.setZoneType(zone.getZoneType().toUpperCase());
        }
        if (zone.getRadiusMeters() == null || zone.getRadiusMeters() <= 0) {
            zone.setRadiusMeters(500);
        }
        return zoneRepository.save(zone);
    }

    /**
     * Evaluates a user's live GPS coordinate against all registered geofenced zones
     * and returns active zone triggers plus nearest safe havens.
     */
    public Map<String, Object> checkProximity(double lat, double lng) {
        List<SafetyZone> all = zoneRepository.findAllByOrderByZoneTypeAscNameAsc();
        List<Map<String, Object>> insideZones = new ArrayList<>();
        List<Map<String, Object>> nearbySafeHavens = new ArrayList<>();
        List<Map<String, Object>> cautionAlerts = new ArrayList<>();

        for (SafetyZone z : all) {
            double distMeters = haversineMeters(lat, lng, z.getLatitude(), z.getLongitude());
            int radius = z.getRadiusMeters() != null ? z.getRadiusMeters() : 500;
            boolean inside = distMeters <= radius;
            boolean isCaution = "CAUTION_CORRIDOR".equalsIgnoreCase(z.getZoneType())
                    || "HIGH_RISK".equalsIgnoreCase(z.getZoneType());

            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("id", z.getId());
            entry.put("name", z.getName());
            entry.put("zoneType", z.getZoneType());
            entry.put("latitude", z.getLatitude());
            entry.put("longitude", z.getLongitude());
            entry.put("radiusMeters", radius);
            entry.put("distanceMeters", Math.round(distMeters));
            entry.put("address", z.getAddress());
            entry.put("contactPhone", z.getContactPhone());
            entry.put("operatingHours", z.getOperatingHours());
            entry.put("description", z.getDescription());
            entry.put("insideZone", inside);

            if (inside) {
                insideZones.add(entry);
                if (isCaution) {
                    cautionAlerts.add(entry);
                }
            }

            if (!isCaution && distMeters <= 10000) {
                nearbySafeHavens.add(entry);
            }
        }

        nearbySafeHavens.sort(Comparator.comparingLong(m -> ((Number) m.get("distanceMeters")).longValue()));
        if (nearbySafeHavens.size() > 5) {
            nearbySafeHavens = new ArrayList<>(nearbySafeHavens.subList(0, 5));
        }

        String alertLevel = !cautionAlerts.isEmpty() ? "CAUTION" : (!insideZones.isEmpty() ? "SAFE_HAVEN" : "NORMAL");

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("latitude", lat);
        response.put("longitude", lng);
        response.put("alertLevel", alertLevel);
        response.put("insideZones", insideZones);
        response.put("cautionAlerts", cautionAlerts);
        response.put("nearbySafeHavens", nearbySafeHavens);
        return response;
    }

    /**
     * Scores a planned route corridor between origin and destination using sampled corridor
     * midpoints against verified Safe Havens and Caution/High-Risk corridors.
     */
    public Map<String, Object> scoreRoute(double startLat, double startLng, double destLat, double destLng) {
        List<SafetyZone> all = zoneRepository.findAllByOrderByZoneTypeAscNameAsc();

        // Sample 5 equidistant points along the corridor [0.0, 0.25, 0.5, 0.75, 1.0]
        double[][] samplePoints = new double[5][2];
        for (int i = 0; i < 5; i++) {
            double t = i * 0.25;
            samplePoints[i][0] = startLat + (destLat - startLat) * t;
            samplePoints[i][1] = startLng + (destLng - startLng) * t;
        }

        int safeHavensOnCorridor = 0;
        int cautionZonesOnCorridor = 0;
        List<Map<String, Object>> corridorZones = new ArrayList<>();

        for (SafetyZone z : all) {
            double minDist = Double.MAX_VALUE;
            for (double[] pt : samplePoints) {
                double d = haversineMeters(pt[0], pt[1], z.getLatitude(), z.getLongitude());
                if (d < minDist) {
                    minDist = d;
                }
            }

            int corridorThreshold = Math.max(z.getRadiusMeters() != null ? z.getRadiusMeters() : 500, 1500);
            if (minDist <= corridorThreshold) {
                boolean isCaution = "CAUTION_CORRIDOR".equalsIgnoreCase(z.getZoneType())
                        || "HIGH_RISK".equalsIgnoreCase(z.getZoneType());
                if (isCaution) {
                    cautionZonesOnCorridor++;
                } else {
                    safeHavensOnCorridor++;
                }

                Map<String, Object> item = new LinkedHashMap<>();
                item.put("id", z.getId());
                item.put("name", z.getName());
                item.put("zoneType", z.getZoneType());
                item.put("distanceMeters", Math.round(minDist));
                item.put("address", z.getAddress());
                item.put("contactPhone", z.getContactPhone());
                corridorZones.add(item);
            }
        }

        double routeDistanceKm = haversineMeters(startLat, startLng, destLat, destLng) / 1000.0;
        int score = 78 + (safeHavensOnCorridor * 5) - (cautionZonesOnCorridor * 15);
        score = Math.max(25, Math.min(98, score));

        String rating = score >= 80 ? "SAFE" : (score >= 60 ? "MODERATE" : "CAUTION");
        String recommendation = rating.equals("SAFE")
                ? "Well-covered corridor with verified police/safe-haven checkpoints along the route."
                : rating.equals("MODERATE")
                    ? "Standard urban corridor. Keep Smart Journey active and share your Reverse Tracking link."
                    : "Caution corridor detected near this route. Prefer well-lit main roads and pre-arm SOS contacts.";

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("safetyScore", score);
        res.put("rating", rating);
        res.put("routeDistanceKm", Math.round(routeDistanceKm * 10.0) / 10.0);
        res.put("safeHavensCount", safeHavensOnCorridor);
        res.put("cautionZonesCount", cautionZonesOnCorridor);
        res.put("corridorZones", corridorZones);
        res.put("recommendation", recommendation);
        return res;
    }

    public static double haversineMeters(double lat1, double lon1, double lat2, double lon2) {
        final double R = 6371000.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}

