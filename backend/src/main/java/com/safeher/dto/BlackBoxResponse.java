package com.safeher.dto;

import com.safeher.model.JourneyStatus;
import com.safeher.model.Location;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public class BlackBoxResponse {

    private String recordType; // JOURNEY or SOS
    private Long referenceId;
    private String title;
    private String status;
    private String trackingToken;
    private LastSafeMoment lastSafeMoment;
    private List<BreadcrumbItem> breadcrumbs = new ArrayList<>();
    private List<BreadcrumbItem> reversedTrail = new ArrayList<>();
    private List<TimelineEvent> timeline = new ArrayList<>();

    public static class LastSafeMoment {
        private Double latitude;
        private Double longitude;
        private Double accuracy;
        private Instant timestamp;
        private String mapsUrl;
        private String summary;

        public Double getLatitude() { return latitude; }
        public void setLatitude(Double latitude) { this.latitude = latitude; }
        public Double getLongitude() { return longitude; }
        public void setLongitude(Double longitude) { this.longitude = longitude; }
        public Double getAccuracy() { return accuracy; }
        public void setAccuracy(Double accuracy) { this.accuracy = accuracy; }
        public Instant getTimestamp() { return timestamp; }
        public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }
        public String getMapsUrl() { return mapsUrl; }
        public void setMapsUrl(String mapsUrl) { this.mapsUrl = mapsUrl; }
        public String getSummary() { return summary; }
        public void setSummary(String summary) { this.summary = summary; }
    }

    public static class BreadcrumbItem {
        private Long id;
        private Double latitude;
        private Double longitude;
        private Double accuracy;
        private String note;
        private Instant recordedAt;
        private String mapsUrl;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Double getLatitude() { return latitude; }
        public void setLatitude(Double latitude) { this.latitude = latitude; }
        public Double getLongitude() { return longitude; }
        public void setLongitude(Double longitude) { this.longitude = longitude; }
        public Double getAccuracy() { return accuracy; }
        public void setAccuracy(Double accuracy) { this.accuracy = accuracy; }
        public String getNote() { return note; }
        public void setNote(String note) { this.note = note; }
        public Instant getRecordedAt() { return recordedAt; }
        public void setRecordedAt(Instant recordedAt) { this.recordedAt = recordedAt; }
        public String getMapsUrl() { return mapsUrl; }
        public void setMapsUrl(String mapsUrl) { this.mapsUrl = mapsUrl; }
    }

    public static class TimelineEvent {
        private Instant timestamp;
        private String category; // JOURNEY, GPS, SOS, NOTIFICATION
        private String title;
        private String detail;
        private String status;

        public TimelineEvent() {}

        public TimelineEvent(Instant timestamp, String category, String title, String detail, String status) {
            this.timestamp = timestamp;
            this.category = category;
            this.title = title;
            this.detail = detail;
            this.status = status;
        }

        public Instant getTimestamp() { return timestamp; }
        public void setTimestamp(Instant timestamp) { this.timestamp = timestamp; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDetail() { return detail; }
        public void setDetail(String detail) { this.detail = detail; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
    }

    public String getRecordType() { return recordType; }
    public void setRecordType(String recordType) { this.recordType = recordType; }
    public Long getReferenceId() { return referenceId; }
    public void setReferenceId(Long referenceId) { this.referenceId = referenceId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getTrackingToken() { return trackingToken; }
    public void setTrackingToken(String trackingToken) { this.trackingToken = trackingToken; }
    public LastSafeMoment getLastSafeMoment() { return lastSafeMoment; }
    public void setLastSafeMoment(LastSafeMoment lastSafeMoment) { this.lastSafeMoment = lastSafeMoment; }
    public List<BreadcrumbItem> getBreadcrumbs() { return breadcrumbs; }
    public void setBreadcrumbs(List<BreadcrumbItem> breadcrumbs) { this.breadcrumbs = breadcrumbs; }
    public List<BreadcrumbItem> getReversedTrail() { return reversedTrail; }
    public void setReversedTrail(List<BreadcrumbItem> reversedTrail) { this.reversedTrail = reversedTrail; }
    public List<TimelineEvent> getTimeline() { return timeline; }
    public void setTimeline(List<TimelineEvent> timeline) { this.timeline = timeline; }
}

