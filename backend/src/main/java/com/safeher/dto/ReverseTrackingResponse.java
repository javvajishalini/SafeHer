package com.safeher.dto;

import com.safeher.model.JourneyStatus;
import com.safeher.model.Location;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

public class ReverseTrackingResponse {
    private Long journeyId;
    private String title;
    private JourneyStatus status;
    private Location startLocation;
    private Location destination;
    private Double lastLatitude;
    private Double lastLongitude;
    private Instant lastLocationUpdate;
    private Instant expectedArrivalAt;
    private Instant startedAt;
    private String lastLocationUrl;
    private BlackBoxResponse.LastSafeMoment lastSafeMoment;
    private List<BlackBoxResponse.BreadcrumbItem> breadcrumbs = new ArrayList<>();
    private List<BlackBoxResponse.BreadcrumbItem> reversedTrail = new ArrayList<>();

    public Long getJourneyId() { return journeyId; }
    public void setJourneyId(Long journeyId) { this.journeyId = journeyId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public JourneyStatus getStatus() { return status; }
    public void setStatus(JourneyStatus status) { this.status = status; }
    public Location getStartLocation() { return startLocation; }
    public void setStartLocation(Location startLocation) { this.startLocation = startLocation; }
    public Location getDestination() { return destination; }
    public void setDestination(Location destination) { this.destination = destination; }
    public Double getLastLatitude() { return lastLatitude; }
    public void setLastLatitude(Double lastLatitude) { this.lastLatitude = lastLatitude; }
    public Double getLastLongitude() { return lastLongitude; }
    public void setLastLongitude(Double lastLongitude) { this.lastLongitude = lastLongitude; }
    public Instant getLastLocationUpdate() { return lastLocationUpdate; }
    public void setLastLocationUpdate(Instant lastLocationUpdate) { this.lastLocationUpdate = lastLocationUpdate; }
    public Instant getExpectedArrivalAt() { return expectedArrivalAt; }
    public void setExpectedArrivalAt(Instant expectedArrivalAt) { this.expectedArrivalAt = expectedArrivalAt; }
    public Instant getStartedAt() { return startedAt; }
    public void setStartedAt(Instant startedAt) { this.startedAt = startedAt; }
    public String getLastLocationUrl() { return lastLocationUrl; }
    public void setLastLocationUrl(String lastLocationUrl) { this.lastLocationUrl = lastLocationUrl; }
    public BlackBoxResponse.LastSafeMoment getLastSafeMoment() { return lastSafeMoment; }
    public void setLastSafeMoment(BlackBoxResponse.LastSafeMoment lastSafeMoment) { this.lastSafeMoment = lastSafeMoment; }
    public List<BlackBoxResponse.BreadcrumbItem> getBreadcrumbs() { return breadcrumbs; }
    public void setBreadcrumbs(List<BlackBoxResponse.BreadcrumbItem> breadcrumbs) { this.breadcrumbs = breadcrumbs; }
    public List<BlackBoxResponse.BreadcrumbItem> getReversedTrail() { return reversedTrail; }
    public void setReversedTrail(List<BlackBoxResponse.BreadcrumbItem> reversedTrail) { this.reversedTrail = reversedTrail; }
}

