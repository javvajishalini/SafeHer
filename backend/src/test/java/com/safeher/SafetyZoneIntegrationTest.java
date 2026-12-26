package com.safeher;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.safeher.dto.RegisterRequest;
import com.safeher.model.SafetyZone;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class SafetyZoneIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @Test
    void testSafetyZones_seededList_proximityCheck_andRouteScore() throws Exception {
        // 1) Public read of seeded verified safety zones
        mockMvc.perform(get("/api/safety-zones"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(greaterThanOrEqualTo(6)));

        // 2) Caution corridor check near seeded Outer Ring Service Lane (17.4126, 78.4192)
        mockMvc.perform(get("/api/safety-zones/check")
                        .param("lat", "17.4126")
                        .param("lng", "78.4192"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.alertLevel").value("CAUTION"))
                .andExpect(jsonPath("$.cautionAlerts.length()").value(greaterThanOrEqualTo(1)));

        // 3) Safe haven check inside Abids Police Post (17.385044, 78.486671)
        mockMvc.perform(get("/api/safety-zones/check")
                        .param("lat", "17.385044")
                        .param("lng", "78.486671"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.alertLevel").value("SAFE_HAVEN"))
                .andExpect(jsonPath("$.nearbySafeHavens.length()").value(greaterThanOrEqualTo(1)));

        // 4) Safe Route Planning score between Abids and Gachibowli
        mockMvc.perform(get("/api/safety-zones/route-score")
                        .param("startLat", "17.385044")
                        .param("startLng", "78.486671")
                        .param("destLat", "17.440081")
                        .param("destLng", "78.348915"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.safetyScore").isNumber())
                .andExpect(jsonPath("$.rating").isNotEmpty())
                .andExpect(jsonPath("$.safeHavensCount").value(greaterThanOrEqualTo(2)));

        // 5) Creating a custom zone requires authentication
        SafetyZone custom = new SafetyZone();
        custom.setName("Campus Night Gate Security");
        custom.setZoneType("INSTITUTIONAL_SECURITY");
        custom.setLatitude(17.445);
        custom.setLongitude(78.35);
        custom.setRadiusMeters(400);

        mockMvc.perform(post("/api/safety-zones")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(custom)))
                .andExpect(status().isUnauthorized());

        String token = registerUser("Zone Tester", "zone-" + System.nanoTime() + "@safeher.com");
        mockMvc.perform(post("/api/safety-zones")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(custom)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Campus Night Gate Security"));
    }

    private String registerUser(String name, String email) throws Exception {
        RegisterRequest req = new RegisterRequest();
        req.setFullName(name);
        req.setEmail(email);
        req.setPhoneNumber("+91-9333333333");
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

