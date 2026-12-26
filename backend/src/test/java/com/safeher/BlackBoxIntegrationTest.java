package com.safeher;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.safeher.dto.CreateJourneyRequest;
import com.safeher.dto.RegisterRequest;
import com.safeher.model.Location;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.time.LocalTime;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class BlackBoxIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private com.safeher.repository.UserRepository userRepository;
    @Autowired private com.safeher.repository.JourneyRepository journeyRepository;
    @Autowired private com.safeher.repository.JourneyBreadcrumbRepository breadcrumbRepository;
    @Autowired private com.safeher.repository.SOSIncidentRepository sosRepository;
    @Autowired private com.safeher.repository.EmergencyContactRepository contactRepository;

    private String ownerToken;
    private String otherToken;

    @BeforeEach
    void setUp() throws Exception {
        breadcrumbRepository.deleteAll();
        sosRepository.deleteAll();
        journeyRepository.deleteAll();
        contactRepository.deleteAll();
        userRepository.deleteAll();

        ownerToken = registerAndGetToken("Owner User", "blackbox-owner@safeher.com", "+91-9111111111");
        otherToken = registerAndGetToken("Other User", "blackbox-other@safeher.com", "+91-9222222222");
    }

    @Test
    void testDigitalBlackBox_LastSafeMoment_andReverseTracking() throws Exception {
        CreateJourneyRequest req = new CreateJourneyRequest();
        req.setTitle("Late Evening Cab");
        req.setStartLocation(new Location("Madhapur", 17.385044, 78.486671));
        req.setDestination(new Location("Gachibowli", 17.440081, 78.348915));
        req.setJourneyDate(LocalDate.now());
        req.setPlannedStartTime(LocalTime.of(21, 0));
        req.setExpectedArrivalTime(LocalTime.of(21, 45));
        req.setSafetyBufferMinutes(15);

        MvcResult createdRes = mockMvc.perform(post("/api/journeys")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andReturn();

        long journeyId = objectMapper.readTree(createdRes.getResponse().getContentAsString()).path("id").asLong();

        // Start journey -> records 1st breadcrumb & generates trackingToken
        ObjectNode startBody = objectMapper.createObjectNode();
        startBody.put("latitude", 17.385044);
        startBody.put("longitude", 78.486671);
        startBody.put("expectedDurationMinutes", 45);

        MvcResult startRes = mockMvc.perform(post("/api/journeys/" + journeyId + "/start")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(startBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.trackingToken").isNotEmpty())
                .andReturn();

        String trackingToken = objectMapper.readTree(startRes.getResponse().getContentAsString())
                .path("trackingToken").asText();

        // Push a safe en-route breadcrumb
        ObjectNode locUpdate = objectMapper.createObjectNode();
        locUpdate.put("latitude", 17.391000);
        locUpdate.put("longitude", 78.490000);
        locUpdate.put("accuracy", 8.5);

        mockMvc.perform(post("/api/journeys/" + journeyId + "/location")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(locUpdate)))
                .andExpect(status().isOk());

        // Trigger IN_JOURNEY SOS at a distress coordinate
        ObjectNode sosBody = objectMapper.createObjectNode();
        sosBody.put("latitude", 17.405000);
        sosBody.put("longitude", 78.501000);
        sosBody.put("accuracy", 12.0);
        sosBody.put("sosType", "IN_JOURNEY");
        sosBody.put("journeyId", journeyId);

        MvcResult sosRes = mockMvc.perform(post("/api/sos")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sosBody)))
                .andExpect(status().isCreated())
                .andReturn();

        long sosId = objectMapper.readTree(sosRes.getResponse().getContentAsString()).path("id").asLong();

        // 1) Inspect Journey Digital Black Box
        mockMvc.perform(get("/api/journeys/" + journeyId + "/black-box")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recordType").value("JOURNEY"))
                .andExpect(jsonPath("$.trackingToken").value(trackingToken))
                .andExpect(jsonPath("$.breadcrumbs.length()").value(3))
                .andExpect(jsonPath("$.reversedTrail.length()").value(3))
                .andExpect(jsonPath("$.reversedTrail[0].latitude").value(17.405))
                .andExpect(jsonPath("$.lastSafeMoment.latitude").value(17.391))
                .andExpect(jsonPath("$.timeline.length()").value(greaterThanOrEqualTo(5)));

        // 2) Inspect SOS Digital Black Box
        mockMvc.perform(get("/api/sos/" + sosId + "/black-box")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recordType").value("SOS"))
                .andExpect(jsonPath("$.lastSafeMoment.latitude").value(17.391))
                .andExpect(jsonPath("$.breadcrumbs.length()").value(3));

        // 3) Public Guardian Reverse Tracking via shareable token (no Authorization header)
        mockMvc.perform(get("/api/journeys/track/" + trackingToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.journeyId").value(journeyId))
                .andExpect(jsonPath("$.title").value("Late Evening Cab"))
                .andExpect(jsonPath("$.reversedTrail.length()").value(3))
                .andExpect(jsonPath("$.lastSafeMoment.latitude").value(17.391));

        // 4) Ownership enforcement: another user cannot access owner's Black Box
        mockMvc.perform(get("/api/journeys/" + journeyId + "/black-box")
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/sos/" + sosId + "/black-box")
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());
    }

    private String registerAndGetToken(String name, String email, String phone) throws Exception {
        RegisterRequest req = new RegisterRequest();
        req.setFullName(name);
        req.setEmail(email);
        req.setPhoneNumber(phone);
        req.setPassword("SafeHer@2024");

        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.path("token").asText();
    }
}
