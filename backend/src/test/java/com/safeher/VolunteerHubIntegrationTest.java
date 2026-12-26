package com.safeher;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.safeher.dto.RegisterRequest;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class VolunteerHubIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @Test
    void testVolunteerResponders_dispatchPing_andChecklists() throws Exception {
        String token = registerUser("Hub Tester", "hub-" + System.nanoTime() + "@safeher.com");

        // 1) List seeded responders sorted by proximity
        MvcResult listRes = mockMvc.perform(get("/api/volunteers")
                        .header("Authorization", "Bearer " + token)
                        .param("lat", "17.448")
                        .param("lng", "78.391"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(greaterThanOrEqualTo(5)))
                .andExpect(jsonPath("$[0].distanceKm").isNumber())
                .andReturn();

        long firstResponderId = objectMapper.readTree(listRes.getResponse().getContentAsString())
                .get(0).path("id").asLong();

        // 2) Dispatch community assistance ping
        ObjectNode pingBody = objectMapper.createObjectNode();
        pingBody.put("responderId", firstResponderId);
        pingBody.put("latitude", 17.448);
        pingBody.put("longitude", 78.391);
        pingBody.put("message", "Need accompaniment at Metro gate.");

        mockMvc.perform(post("/api/volunteers/dispatch")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(pingBody)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DISPATCHED"))
                .andExpect(jsonPath("$.notificationId").isNumber());

        // 3) Checklists seeded for user + custom add + toggle
        mockMvc.perform(get("/api/volunteers/checklists")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(greaterThanOrEqualTo(5)));

        ObjectNode addItem = objectMapper.createObjectNode();
        addItem.put("title", "Charge power bank");
        addItem.put("category", "Hardware");

        MvcResult added = mockMvc.perform(post("/api/volunteers/checklists")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(addItem)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.completed").value(false))
                .andReturn();

        long itemId = objectMapper.readTree(added.getResponse().getContentAsString()).path("id").asLong();

        mockMvc.perform(patch("/api/volunteers/checklists/" + itemId + "/toggle")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completed").value(true));
    }

    private String registerUser(String name, String email) throws Exception {
        RegisterRequest req = new RegisterRequest();
        req.setFullName(name);
        req.setEmail(email);
        req.setPhoneNumber("+91-9444444444");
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

