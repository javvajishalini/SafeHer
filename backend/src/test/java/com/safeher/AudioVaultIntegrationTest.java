package com.safeher;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.safeher.dto.RegisterRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class AudioVaultIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private com.safeher.repository.AudioRecordingRepository audioRepository;

    private String ownerToken;
    private String otherToken;

    @BeforeEach
    void setUp() throws Exception {
        audioRepository.deleteAll();
        ownerToken = registerUser("Audio Owner", "audio-owner-" + System.nanoTime() + "@safeher.com");
        otherToken = registerUser("Audio Intruder", "audio-other-" + System.nanoTime() + "@safeher.com");
    }

    @Test
    void testAudioVault_upload_list_stream_delete_andOwnership() throws Exception {
        byte[] sampleBytes = new byte[] { 0x1a, 0x45, (byte) 0xdf, (byte) 0xa3, 0x01, 0x02, 0x03 };
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "evidence-sample.webm",
                "audio/webm",
                sampleBytes
        );

        // 1) Upload evidence audio
        MvcResult uploadRes = mockMvc.perform(multipart("/api/audio")
                        .file(file)
                        .param("durationSeconds", "12")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.filename").value("evidence-sample.webm"))
                .andExpect(jsonPath("$.durationSeconds").value(12))
                .andExpect(jsonPath("$.audioData").doesNotExist())
                .andReturn();

        long audioId = objectMapper.readTree(uploadRes.getResponse().getContentAsString()).path("id").asLong();

        // 2) List recordings
        mockMvc.perform(get("/api/audio")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].id").value(audioId));

        // 3) Owner can stream/download audio payload
        mockMvc.perform(get("/api/audio/" + audioId + "/file")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(content().bytes(sampleBytes));

        // 4) Other user is blocked from streaming or deleting owner's audio
        mockMvc.perform(get("/api/audio/" + audioId + "/file")
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/audio/" + audioId)
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isNotFound());

        // 5) Owner deletes recording
        mockMvc.perform(delete("/api/audio/" + audioId)
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/audio")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    private String registerUser(String name, String email) throws Exception {
        RegisterRequest req = new RegisterRequest();
        req.setFullName(name);
        req.setEmail(email);
        req.setPhoneNumber("+91-9555555555");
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

