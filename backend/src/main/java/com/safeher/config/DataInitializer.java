package com.safeher.config;

import com.safeher.model.*;
import com.safeher.repository.EmergencyContactRepository;
import com.safeher.repository.SafetyTipRepository;
import com.safeher.repository.UserRepository;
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
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepository,
            EmergencyContactRepository contactRepository,
            SafetyTipRepository safetyTipRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.contactRepository = contactRepository;
        this.safetyTipRepository = safetyTipRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUsersAndContacts();
        seedSafetyTips();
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
}
