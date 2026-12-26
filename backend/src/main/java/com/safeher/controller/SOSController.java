package com.safeher.controller;

import com.safeher.dto.BlackBoxResponse;
import com.safeher.dto.SOSRequest;
import com.safeher.dto.SOSResponse;
import com.safeher.security.UserDetailsImpl;
import com.safeher.service.BlackBoxService;
import com.safeher.service.SOSService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sos")
public class SOSController {

    @Autowired
    private SOSService sosService;

    @Autowired
    private BlackBoxService blackBoxService;

    @PostMapping
    public ResponseEntity<SOSResponse> activateSOS(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @Valid @RequestBody SOSRequest request) {
        return new ResponseEntity<>(sosService.activateSOS(userDetails.getId(), request), HttpStatus.CREATED);
    }

    @GetMapping("/active")
    public ResponseEntity<SOSResponse> getActiveSOS(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        SOSResponse active = sosService.getActiveSOS(userDetails.getId());
        if (active == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(active);
    }

    @GetMapping("/history")
    public ResponseEntity<List<SOSResponse>> getHistory(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(sosService.getUserSOSHistory(userDetails.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SOSResponse> getSOSIncident(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(sosService.getSOSIncident(id, userDetails.getId()));
    }

    @PostMapping("/{id}/resolve")
    public ResponseEntity<SOSResponse> resolveSOSPost(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(sosService.resolveSOS(id, userDetails.getId()));
    }

    @PatchMapping("/{id}/resolve")
    public ResponseEntity<SOSResponse> resolveSOS(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(sosService.resolveSOS(id, userDetails.getId()));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<SOSResponse> cancelSOSPost(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(sosService.cancelSOS(id, userDetails.getId()));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<SOSResponse> cancelSOS(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(sosService.cancelSOS(id, userDetails.getId()));
    }

    @GetMapping("/{id}/black-box")
    public ResponseEntity<BlackBoxResponse> getSosBlackBox(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(blackBoxService.getSosBlackBox(id, userDetails.getId()));
    }
}
