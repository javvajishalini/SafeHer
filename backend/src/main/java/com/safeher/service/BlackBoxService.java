package com.safeher.service;

import com.safeher.dto.BlackBoxResponse;
import com.safeher.dto.ReverseTrackingResponse;
import com.safeher.model.Journey;
import com.safeher.model.JourneyBreadcrumb;
import com.safeher.model.Notification;
import com.safeher.model.SOSIncident;
import com.safeher.repository.JourneyBreadcrumbRepository;
import com.safeher.repository.JourneyRepository;
import com.safeher.repository.NotificationRepository;
import com.safeher.repository.SOSIncidentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

/**
 * Service backing the Emergency Digital Black Box, Last Safe Moment Reconstruction,
 * and Guardian Reverse Tracking telemetry.
 */
@Service
public class BlackBoxService {

    @Autowired private JourneyRepository journeyRepository;
    @Autowired private JourneyBreadcrumbRepository breadcrumbRepository;
    @Autowired private SOSIncidentRepository sosRepository;
    @Autowired private NotificationRepository notificationRepository;

    @Transactional
    public BlackBoxResponse getJourneyBlackBox(Long journeyId, Long userId) {
        Journey journey = journeyRepository.findByIdAndUserId(journeyId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Journey not found"));

        ensureTrackingToken(journey);
        return buildJourneyBlackBox(journey);
    }

    @Transactional(readOnly = true)
    public BlackBoxResponse getSosBlackBox(Long sosId, Long userId) {
        SOSIncident sos = sosRepository.findByIdAndUserId(sosId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "SOS incident not found"));

        BlackBoxResponse resp = new BlackBoxResponse();
        resp.setRecordType("SOS");
        resp.setReferenceId(sos.getId());
        resp.setTitle("SOS Incident #" + sos.getId() + " (" + sos.getSosType() + ")");
        resp.setStatus(sos.getStatus().name());

        Journey linkedJourney = sos.getJourneyId() != null
                ? journeyRepository.findByIdAndUserId(sos.getJourneyId(), userId).orElse(null)
                : null;

        List<JourneyBreadcrumb> crumbs = linkedJourney != null
                ? breadcrumbRepository.findByJourneyIdOrderByRecordedAtAsc(linkedJourney.getId())
                : Collections.emptyList();

        if (linkedJourney != null) {
            resp.setTrackingToken(linkedJourney.getTrackingToken());
        }

        List<BlackBoxResponse.BreadcrumbItem> breadcrumbItems = mapBreadcrumbs(crumbs);
        resp.setBreadcrumbs(breadcrumbItems);
        resp.setReversedTrail(reverseCopy(breadcrumbItems));

        // Reconstruct Last Safe Moment prior to or at SOS trigger
        BlackBoxResponse.LastSafeMoment lsm = reconstructLastSafeMoment(linkedJourney, crumbs, sos);
        resp.setLastSafeMoment(lsm);

        // Build unified forensic timeline
        List<BlackBoxResponse.TimelineEvent> timeline = new ArrayList<>();
        if (linkedJourney != null) {
            appendJourneyTimelineEvents(linkedJourney, crumbs, timeline);
        }
        appendSosTimelineEvents(sos, timeline);

        List<Notification> notifications = notificationRepository.findByRelatedSosIdOrderByCreatedAtDesc(sos.getId());
        appendNotificationTimelineEvents(notifications, timeline);

        timeline.sort(Comparator.comparing(BlackBoxResponse.TimelineEvent::getTimestamp,
                Comparator.nullsLast(Comparator.naturalOrder())));
        resp.setTimeline(timeline);

        return resp;
    }

    @Transactional(readOnly = true)
    public ReverseTrackingResponse getReverseTrackingByToken(String token) {
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Tracking session not found");
        }
        Journey journey = journeyRepository.findByTrackingToken(token.trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Tracking session not found"));

        List<JourneyBreadcrumb> crumbs = breadcrumbRepository.findByJourneyIdOrderByRecordedAtAsc(journey.getId());
        List<BlackBoxResponse.BreadcrumbItem> items = mapBreadcrumbs(crumbs);

        ReverseTrackingResponse resp = new ReverseTrackingResponse();
        resp.setJourneyId(journey.getId());
        resp.setTitle(journey.getTitle());
        resp.setStatus(journey.getStatus());
        resp.setStartLocation(journey.getStartLocation());
        resp.setDestination(journey.getDestination());
        resp.setLastLatitude(journey.getLastLatitude());
        resp.setLastLongitude(journey.getLastLongitude());
        resp.setLastLocationUpdate(journey.getLastLocationUpdate());
        resp.setExpectedArrivalAt(journey.getExpectedArrivalAt());
        resp.setStartedAt(journey.getStartedAt());
        if (journey.getLastLatitude() != null && journey.getLastLongitude() != null) {
            resp.setLastLocationUrl("https://www.google.com/maps?q=" + journey.getLastLatitude() + "," + journey.getLastLongitude());
        }
        resp.setBreadcrumbs(items);
        resp.setReversedTrail(reverseCopy(items));
        resp.setLastSafeMoment(reconstructLastSafeMoment(journey, crumbs, null));
        return resp;
    }

    private BlackBoxResponse buildJourneyBlackBox(Journey journey) {
        BlackBoxResponse resp = new BlackBoxResponse();
        resp.setRecordType("JOURNEY");
        resp.setReferenceId(journey.getId());
        resp.setTitle(journey.getTitle());
        resp.setStatus(journey.getStatus().name());
        resp.setTrackingToken(journey.getTrackingToken());

        List<JourneyBreadcrumb> crumbs = breadcrumbRepository.findByJourneyIdOrderByRecordedAtAsc(journey.getId());
        List<BlackBoxResponse.BreadcrumbItem> breadcrumbItems = mapBreadcrumbs(crumbs);
        resp.setBreadcrumbs(breadcrumbItems);
        resp.setReversedTrail(reverseCopy(breadcrumbItems));

        List<SOSIncident> linkedSos = sosRepository.findByJourneyIdOrderByCreatedAtDesc(journey.getId());
        SOSIncident primarySos = linkedSos.isEmpty() ? null : linkedSos.get(0);
        resp.setLastSafeMoment(reconstructLastSafeMoment(journey, crumbs, primarySos));

        List<BlackBoxResponse.TimelineEvent> timeline = new ArrayList<>();
        appendJourneyTimelineEvents(journey, crumbs, timeline);

        for (SOSIncident sos : linkedSos) {
            appendSosTimelineEvents(sos, timeline);
        }

        List<Notification> notifications = notificationRepository.findByRelatedJourneyIdOrderByCreatedAtDesc(journey.getId());
        appendNotificationTimelineEvents(notifications, timeline);

        timeline.sort(Comparator.comparing(BlackBoxResponse.TimelineEvent::getTimestamp,
                Comparator.nullsLast(Comparator.naturalOrder())));
        resp.setTimeline(timeline);
        return resp;
    }

    private void ensureTrackingToken(Journey journey) {
        if (journey.getTrackingToken() == null || journey.getTrackingToken().isBlank()) {
            journey.setTrackingToken(UUID.randomUUID().toString().replace("-", "").substring(0, 24));
            journeyRepository.save(journey);
        }
    }

    private List<BlackBoxResponse.BreadcrumbItem> mapBreadcrumbs(List<JourneyBreadcrumb> crumbs) {
        List<BlackBoxResponse.BreadcrumbItem> list = new ArrayList<>(crumbs.size());
        for (JourneyBreadcrumb c : crumbs) {
            BlackBoxResponse.BreadcrumbItem item = new BlackBoxResponse.BreadcrumbItem();
            item.setId(c.getId());
            item.setLatitude(c.getLatitude());
            item.setLongitude(c.getLongitude());
            item.setAccuracy(c.getAccuracy());
            item.setNote(c.getNote());
            item.setRecordedAt(c.getRecordedAt());
            item.setMapsUrl("https://www.google.com/maps?q=" + c.getLatitude() + "," + c.getLongitude());
            list.add(item);
        }
        return list;
    }

    private List<BlackBoxResponse.BreadcrumbItem> reverseCopy(List<BlackBoxResponse.BreadcrumbItem> items) {
        List<BlackBoxResponse.BreadcrumbItem> reversed = new ArrayList<>(items);
        Collections.reverse(reversed);
        return reversed;
    }

    private BlackBoxResponse.LastSafeMoment reconstructLastSafeMoment(
            Journey journey, List<JourneyBreadcrumb> crumbs, SOSIncident sos) {
        BlackBoxResponse.LastSafeMoment lsm = new BlackBoxResponse.LastSafeMoment();

        // Prefer the latest non-SOS breadcrumb captured before distress (or latest breadcrumb overall)
        JourneyBreadcrumb chosen = null;
        Instant cutoff = sos != null ? sos.getTimestamp() : null;
        for (int i = crumbs.size() - 1; i >= 0; i--) {
            JourneyBreadcrumb c = crumbs.get(i);
            boolean isSosMark = c.getNote() != null && c.getNote().startsWith("SOS");
            if (cutoff != null && c.getRecordedAt() != null && c.getRecordedAt().isAfter(cutoff)) {
                continue;
            }
            if (!isSosMark) {
                chosen = c;
                break;
            }
        }
        if (chosen == null && !crumbs.isEmpty()) {
            chosen = crumbs.get(crumbs.size() - 1);
        }

        if (chosen != null) {
            lsm.setLatitude(chosen.getLatitude());
            lsm.setLongitude(chosen.getLongitude());
            lsm.setAccuracy(chosen.getAccuracy());
            lsm.setTimestamp(chosen.getRecordedAt());
            lsm.setMapsUrl("https://www.google.com/maps?q=" + chosen.getLatitude() + "," + chosen.getLongitude());
            lsm.setSummary("Reconstructed from verified GPS telemetry"
                    + (chosen.getNote() != null ? " (" + chosen.getNote() + ")" : "")
                    + ".");
            return lsm;
        }

        if (journey != null && journey.getLastLatitude() != null && journey.getLastLongitude() != null) {
            lsm.setLatitude(journey.getLastLatitude());
            lsm.setLongitude(journey.getLastLongitude());
            lsm.setTimestamp(journey.getLastLocationUpdate() != null ? journey.getLastLocationUpdate() : journey.getStartedAt());
            lsm.setMapsUrl("https://www.google.com/maps?q=" + journey.getLastLatitude() + "," + journey.getLastLongitude());
            lsm.setSummary("Reconstructed from latest Smart Journey location fix.");
            return lsm;
        }

        if (sos != null && sos.getLatitude() != null && sos.getLongitude() != null) {
            lsm.setLatitude(sos.getLatitude());
            lsm.setLongitude(sos.getLongitude());
            lsm.setAccuracy(sos.getAccuracy());
            lsm.setTimestamp(sos.getTimestamp());
            lsm.setMapsUrl("https://www.google.com/maps?q=" + sos.getLatitude() + "," + sos.getLongitude());
            lsm.setSummary("Captured directly at SOS activation trigger.");
            return lsm;
        }

        lsm.setSummary("No GPS telemetry fix was recorded for this session.");
        return lsm;
    }

    private void appendJourneyTimelineEvents(
            Journey journey, List<JourneyBreadcrumb> crumbs, List<BlackBoxResponse.TimelineEvent> timeline) {
        if (journey.getCreatedAt() != null) {
            timeline.add(new BlackBoxResponse.TimelineEvent(
                    journey.getCreatedAt(), "JOURNEY", "Smart Journey Created",
                    journey.getTitle(), "PLANNED"));
        }
        if (journey.getStartedAt() != null) {
            timeline.add(new BlackBoxResponse.TimelineEvent(
                    journey.getStartedAt(), "JOURNEY", "Smart Journey Started",
                    "Monitoring active until " + (journey.getExpectedArrivalAt() != null ? journey.getExpectedArrivalAt() : "arrival"),
                    "ACTIVE"));
        }
        for (JourneyBreadcrumb c : crumbs) {
            timeline.add(new BlackBoxResponse.TimelineEvent(
                    c.getRecordedAt(), "GPS", "GPS Breadcrumb Captured",
                    String.format("%.5f, %.5f", c.getLatitude(), c.getLongitude())
                            + (c.getNote() != null ? " — " + c.getNote() : ""),
                    "RECORDED"));
        }
        if (journey.getCompletedAt() != null) {
            timeline.add(new BlackBoxResponse.TimelineEvent(
                    journey.getCompletedAt(), "JOURNEY", "Safe Arrival Confirmed",
                    journey.getTitle(), "COMPLETED"));
        }
        if (journey.getCancelledAt() != null) {
            timeline.add(new BlackBoxResponse.TimelineEvent(
                    journey.getCancelledAt(), "JOURNEY", "Journey Cancelled",
                    journey.getTitle(), "CANCELLED"));
        }
    }

    private void appendSosTimelineEvents(SOSIncident sos, List<BlackBoxResponse.TimelineEvent> timeline) {
        timeline.add(new BlackBoxResponse.TimelineEvent(
                sos.getTimestamp(), "SOS",
                "SOS Triggered (" + sos.getSosType() + ")",
                sos.getMessage(), sos.getStatus().name()));
        if (sos.getResolvedAt() != null) {
            timeline.add(new BlackBoxResponse.TimelineEvent(
                    sos.getResolvedAt(), "SOS",
                    "SOS " + sos.getStatus().name(),
                    "Incident #" + sos.getId() + " closed", sos.getStatus().name()));
        }
    }

    private void appendNotificationTimelineEvents(
            List<Notification> notifications, List<BlackBoxResponse.TimelineEvent> timeline) {
        for (Notification n : notifications) {
            timeline.add(new BlackBoxResponse.TimelineEvent(
                    n.getCreatedAt(), "NOTIFICATION",
                    n.getType() + " Alert -> " + n.getRecipient(),
                    n.getTitle() != null ? n.getTitle() : n.getMessage(),
                    n.getStatus()));
        }
    }
}

