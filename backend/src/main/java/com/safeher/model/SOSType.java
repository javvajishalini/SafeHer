package com.safeher.model;

/**
 * Types of SOS Emergency Dispatches supported by SafeHer.
 * Explicitly incorporates every SOS mode specified in the project abstract:
 * - ONE_TOUCH / STANDARD: Immediate high-visibility panic button trigger
 * - SILENT: Stealth covert trigger with muted UI/sirens
 * - VOICE: Speech-recognition-activated distress trigger
 * - SHAKE: Physical device motion/accelerometer trigger
 * - HIDDEN: Concealed/disguised UI trigger (calculator/notes disguise)
 * - IN_JOURNEY: Transit-linked distress attached to active Smart Journey
 * - OVERDUE: Automated dead-man's switch triggered on expired journey deadline
 */
public enum SOSType {
    STANDARD,      // Legacy / One-Touch Emergency SOS Distress Beacon
    ONE_TOUCH,     // One-Touch Emergency SOS Distress Beacon
    SILENT,        // Stealth / Silent SOS without loud visual or acoustic indicators
    VOICE,         // Voice-activated emergency distress trigger (e.g. "Help SafeHer")
    SHAKE,         // Physical device shake / accelerometer distress trigger
    HIDDEN,        // Concealed / Disguised interface emergency distress trigger
    IN_JOURNEY,    // Transit / In-Journey Distress SOS (enriches alert with route, start & destination)
    OVERDUE        // Automated Dead-Man's Switch SOS triggered by Journey arrival deadline expiry
}
