package com.safeher.controller;

import com.safeher.model.AudioRecording;
import com.safeher.repository.AudioRecordingRepository;
import com.safeher.security.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/audio")
public class AudioController {

    private static final long MAX_AUDIO_BYTES = 15L * 1024 * 1024; // 15 MB

    @Autowired
    private AudioRecordingRepository audioRepository;

    @GetMapping
    public ResponseEntity<List<AudioRecording>> listRecordings(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(audioRepository.findByUserIdOrderByCreatedAtDesc(userDetails.getId()));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<AudioRecording> uploadRecording(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "durationSeconds", required = false) Integer durationSeconds,
            @RequestParam(value = "sosIncidentId", required = false) Long sosIncidentId) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Audio file is empty");
        }
        if (file.getSize() > MAX_AUDIO_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Audio file exceeds 15 MB limit");
        }

        AudioRecording rec = new AudioRecording();
        rec.setUserId(userDetails.getId());
        String origName = file.getOriginalFilename();
        rec.setFilename((origName != null && !origName.isBlank())
                ? origName
                : "SafeHer-Evidence-" + Instant.now().toEpochMilli() + ".webm");
        rec.setDurationSeconds(durationSeconds != null ? durationSeconds : 0);
        rec.setFileSizeBytes(file.getSize());
        rec.setMimeType(file.getContentType() != null ? file.getContentType() : "audio/webm");
        rec.setSosIncidentId(sosIncidentId);
        rec.setAudioData(file.getBytes());

        return new ResponseEntity<>(audioRepository.save(rec), HttpStatus.CREATED);
    }

    @GetMapping("/{id}/file")
    public ResponseEntity<byte[]> streamRecording(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        AudioRecording rec = audioRepository.findByIdAndUserId(id, userDetails.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Audio recording not found"));

        if (rec.getAudioData() == null || rec.getAudioData().length == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Audio payload unavailable");
        }

        MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;
        try {
            if (rec.getMimeType() != null && !rec.getMimeType().isBlank()) {
                mediaType = MediaType.parseMediaType(rec.getMimeType());
            }
        } catch (Exception ignored) {
        }

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + rec.getFilename() + "\"")
                .body(rec.getAudioData());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRecording(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        AudioRecording rec = audioRepository.findByIdAndUserId(id, userDetails.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Audio recording not found"));
        audioRepository.delete(rec);
        return ResponseEntity.noContent().build();
    }
}

