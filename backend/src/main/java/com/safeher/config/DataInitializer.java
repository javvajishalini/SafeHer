package com.safeher.config;

import com.safeher.model.*;
import com.safeher.repository.EmergencyContactRepository;
import com.safeher.repository.SafetyTipRepository;
import com.safeher.repository.SafetyZoneRepository;
import com.safeher.repository.UserRepository;
import com.safeher.repository.VolunteerResponderRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final EmergencyContactRepository contactRepository;
    private final SafetyTipRepository safetyTipRepository;
    private final SafetyZoneRepository safetyZoneRepository;
    private final VolunteerResponderRepository volunteerResponderRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepository,
            EmergencyContactRepository contactRepository,
            SafetyTipRepository safetyTipRepository,
            SafetyZoneRepository safetyZoneRepository,
            VolunteerResponderRepository volunteerResponderRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.contactRepository = contactRepository;
        this.safetyTipRepository = safetyTipRepository;
        this.safetyZoneRepository = safetyZoneRepository;
        this.volunteerResponderRepository = volunteerResponderRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUsersAndContacts();
        seedSafetyTips();
        seedSafetyZones();
        seedVolunteers();
    }

    private void seedUsersAndContacts() {
        // Seed default demo user
        User demoUser = userRepository.findByEmail("demo@safeher.com").orElseGet(() -> {
            User user = new User();
            user.setFullName("Demo User");
            user.setEmail("demo@safeher.com");
            user.setPassword(passwordEncoder.encode("Password123!"));
            user.setPhoneNumber("9876543210");
            user.setRole(Role.USER);
            user.setAccountStatus(AccountStatus.ACTIVE);
            User saved = userRepository.save(user);
            log.info("Seeded default demo user: demo@safeher.com / Password123!");
            return saved;
        });

        // Seed default admin user
        if (userRepository.findByEmail("admin@safeher.com").isEmpty()) {
            User admin = new User();
            admin.setFullName("SafeHer Administrator");
            admin.setEmail("admin@safeher.com");
            admin.setPassword(passwordEncoder.encode("Admin123!"));
            admin.setPhoneNumber("9999988888");
            admin.setRole(Role.ADMIN);
            admin.setAccountStatus(AccountStatus.ACTIVE);
            userRepository.save(admin);
            log.info("Seeded default admin user: admin@safeher.com / Admin123!");
        }

        // Seed default contacts for demo user if none exist
        if (contactRepository.countByUserId(demoUser.getId()) == 0) {
            EmergencyContact contact1 = new EmergencyContact();
            contact1.setUserId(demoUser.getId());
            contact1.setName("Mom");
            contact1.setPhoneNumber("9876543210");
            contact1.setEmail("mom@example.com");
            contact1.setRelationship("Guardian");
            contact1.setPriority(1);
            contact1.setActive(true);

            EmergencyContact contact2 = new EmergencyContact();
            contact2.setUserId(demoUser.getId());
            contact2.setName("Dad");
            contact2.setPhoneNumber("9876543211");
            contact2.setEmail("dad@example.com");
            contact2.setRelationship("Guardian");
            contact2.setPriority(2);
            contact2.setActive(true);

            contactRepository.saveAll(List.of(contact1, contact2));
            log.info("Seeded default emergency contacts for demo user.");
        }
    }

    private void seedSafetyTips() {
        if (safetyTipRepository.count() == 0) {
            SafetyTip tip1 = new SafetyTip();
            tip1.setCategory("Transit");
            tip1.setTitle("Share Live Trip Status");
            tip1.setContent("Always activate Smart Journey before traveling at night or taking unfamiliar transit routes to keep trusted guardians updated in real time.");
            tip1.setIcon("Navigation");
            tip1.setDisplayOrder(1);

            SafetyTip tip2 = new SafetyTip();
            tip2.setCategory("Emergency");
            tip2.setTitle("Silent SOS Protocol");
            tip2.setContent("In situations where triggering an audible alarm could escalate risk, use Silent SOS to dispatch covert distress coordinates without making sound.");
            tip2.setIcon("EyeOff");
            tip2.setDisplayOrder(2);

            SafetyTip tip3 = new SafetyTip();
            tip3.setCategory("Awareness");
            tip3.setTitle("Stay Alert in Transitional Areas");
            tip3.setContent("Avoid using headphones or staring at your phone in parking structures, alleys, or poorly lit subway stations.");
            tip3.setIcon("ShieldCheck");
            tip3.setDisplayOrder(3);

            SafetyTip tip4 = new SafetyTip();
            tip4.setCategory("Digital");
            tip4.setTitle("Regularly Update Emergency Contacts");
            tip4.setContent("Verify that emergency contact phone numbers and email addresses are current so alerts reach them without delay.");
            tip4.setIcon("Users");
            tip4.setDisplayOrder(4);

            safetyTipRepository.saveAll(List.of(tip1, tip2, tip3, tip4));
            log.info("Seeded initial safety tips.");
        }
    }

    private void seedSafetyZones() {
        if (safetyZoneRepository.count() == 0) {
            List<SafetyZone> zones = List.of(
                    buildZone("Hyderabad Women's Safety Police Post", "POLICE_POST", 17.385044, 78.486671, 800,
                            "Hyderabad", "Abids Main Junction", "112", "24/7"),
                    buildZone("Madhapur 24x7 Safe Pharmacy & Refuge", "SAFE_BUSINESS", 17.448294, 78.391487, 500,
                            "Hyderabad", "Hitech City Road, Madhapur", "+91-40-23110099", "24/7"),
                    buildZone("Gachibowli Tech Park Institutional Security", "INSTITUTIONAL_SECURITY", 17.440081, 78.348915, 700,
                            "Hyderabad", "Financial District Gate 1", "+91-40-44551091", "24/7"),
                    buildZone("Outer Ring Service Lane Caution Corridor", "CAUTION_CORRIDOR", 17.412600, 78.419200, 900,
                            "Hyderabad", "Low-lighting bypass stretch", null, "20:00 - 05:30"),
                    buildZone("Kurnool Town Women's Help Desk", "POLICE_POST", 15.828126, 78.037279, 900,
                            "Kurnool", "Raj Vihar Circle", "1091", "24/7"),
                    buildZone("Bengaluru Indiranagar Metro Security Desk", "INSTITUTIONAL_SECURITY", 12.978369, 77.640836, 650,
                            "Bengaluru", "100 Feet Road Metro Station", "112", "05:00 - 23:30")
            );
            safetyZoneRepository.saveAll(zones);
            log.info("Seeded {} verified safety zones and caution corridors.", zones.size());
        }
    }

    private SafetyZone buildZone(
            String name, String type, double lat, double lng, int radiusMeters,
            String city, String address, String phone, String hours) {
        SafetyZone z = new SafetyZone();
        z.setName(name);
        z.setZoneType(type);
        z.setLatitude(lat);
        z.setLongitude(lng);
        z.setRadiusMeters(radiusMeters);
        z.setCity(city);
        z.setAddress(address);
        z.setContactPhone(phone);
        z.setOperatingHours(hours);
        z.setVerified(true);
        z.setDescription("Verified " + type.replace('_', ' ').toLowerCase() + " zone in " + city);
        return z;
    }

    private void seedVolunteers() {
        if (volunteerResponderRepository.count() == 0) {
            List<VolunteerResponder> responders = List.of(
                    buildResponder("Ananya Reddy — Certified First-Aid Volunteer", "VERIFIED_VOLUNTEER",
                            "Hyderabad", "Madhapur / Hitech City", 17.448294, 78.391487,
                            "+91-9848011223", "ananya.volunteer@safeher.org", "VLT-1042", "06:00 - 23:00",
                            "Trained rapid-escort & CPR-certified community guardian."),
                    buildResponder("Divya Sharma — Night Shift Transit Buddy", "VERIFIED_VOLUNTEER",
                            "Hyderabad", "Gachibowli / Financial District", 17.440081, 78.348915,
                            "+91-9848099887", "divya.volunteer@safeher.org", "VLT-1089", "18:00 - 04:00",
                            "Verified corporate shuttle safety volunteer."),
                    buildResponder("Apollo 24x7 Safe Pharmacy & Refuge Point", "SAFE_BUSINESS",
                            "Hyderabad", "Jubilee Hills Checkpost", 17.428800, 78.412600,
                            "+91-40-23556677", "refuge-jh@safeher-partners.org", "SBZ-201", "24/7",
                            "Well-lit 24-hour refuge storefront with CCTV and trained staff."),
                    buildResponder("Metro Rail Institutional Security Control", "INSTITUTIONAL_SECURITY",
                            "Hyderabad", "Ameerpet Interchange", 17.437500, 78.448300,
                            "+91-40-23332555", "security@hydmetro-safeher.org", "INS-405", "05:30 - 23:45",
                            "Dedicated women's security booth at concourse level."),
                    buildResponder("IIIT / Campus Institutional Patrol Desk", "INSTITUTIONAL_SECURITY",
                            "Hyderabad", "Gachibowli Main Gate", 17.444900, 78.349800,
                            "+91-40-66531000", "campus-security@safeher-partners.org", "INS-412", "24/7",
                            "24x7 campus quick-response security escort vehicle.")
            );
            volunteerResponderRepository.saveAll(responders);
            log.info("Seeded {} verified community responders and safe businesses.", responders.size());
        }
    }

    private VolunteerResponder buildResponder(
            String name, String type, String city, String area, double lat, double lng,
            String phone, String email, String badge, String hours, String notes) {
        VolunteerResponder v = new VolunteerResponder();
        v.setFullName(name);
        v.setResponderType(type);
        v.setCity(city);
        v.setArea(area);
        v.setLatitude(lat);
        v.setLongitude(lng);
        v.setPhoneNumber(phone);
        v.setEmail(email);
        v.setBadgeNumber(badge);
        v.setOperatingHours(hours);
        v.setNotes(notes);
        v.setAvailable(true);
        v.setVerified(true);
        return v;
    }
}
