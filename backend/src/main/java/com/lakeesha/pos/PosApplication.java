package com.lakeesha.pos;

import com.lakeesha.pos.model.Item;
import com.lakeesha.pos.model.ItemCategory;
import com.lakeesha.pos.model.User;
import com.lakeesha.pos.repository.ItemCategoryRepository;
import com.lakeesha.pos.repository.ItemRepository;
import com.lakeesha.pos.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.List;

@SpringBootApplication
public class PosApplication {

    public static void main(String[] args) {
        SpringApplication.run(PosApplication.class, args);
    }

    @Bean
    public CommandLineRunner initDatabase(
            UserRepository userRepository,
            ItemCategoryRepository categoryRepository,
            ItemRepository itemRepository,
            PasswordEncoder passwordEncoder) {
        return args -> {
            // 1. Seed Users if empty
            if (userRepository.count() == 0) {
                User admin = new User(
                        "Admin Manager",
                        "admin@lakeesha.com",
                        passwordEncoder.encode("admin123"),
                        "admin"
                );
                User cashier = new User(
                        "Cashier Staff",
                        "cashier@lakeesha.com",
                        passwordEncoder.encode("cashier123"),
                        "cashier"
                );
                userRepository.saveAll(List.of(admin, cashier));
                System.out.println(">>> Database Seeded: Default Users Created (admin@lakeesha.com / cashier@lakeesha.com)");
            }

            // 2. Seed Categories if empty
            if (categoryRepository.count() == 0) {
                ItemCategory dryRations = new ItemCategory("Dry Rations", "Sillara Badu - Rice, flour, sugar, lentils, and grains.");
                ItemCategory dairy = new ItemCategory("Dairy & Beverages", "Milk powder, tea leaves, butter, and cheese.");
                ItemCategory household = new ItemCategory("Household Essentials", "Soaps, detergents, cleaning products, and essentials.");
                categoryRepository.saveAll(List.of(dryRations, dairy, household));
                System.out.println(">>> Database Seeded: Product Categories Created");
            }

            // 3. Seed Items if empty
            if (itemRepository.count() == 0) {
                ItemCategory dryRations = categoryRepository.findByName("Dry Rations").orElseThrow();
                ItemCategory dairy = categoryRepository.findByName("Dairy & Beverages").orElseThrow();
                ItemCategory household = categoryRepository.findByName("Household Essentials").orElseThrow();

                Item rice = new Item("Keeri Samba Rice 1kg", "GR-KS-001", dryRations, 280.00, 320.00, 120, 20);
                Item dhal = new Item("Red Dhal (Parippu) 1kg", "GR-RD-002", dryRations, 240.00, 285.00, 80, 15);
                Item sugar = new Item("White Sugar 1kg", "GR-WS-003", dryRations, 220.00, 260.00, 150, 25);
                Item oil = new Item("Coconut Oil 1L Bottle", "GR-CO-004", dryRations, 580.00, 650.00, 50, 10);
                Item tea = new Item("Watawala Tea 200g", "DY-WT-005", dairy, 330.00, 380.00, 60, 12);
                Item milk = new Item("Anchor Milk Powder 400g", "DY-AM-006", dairy, 950.00, 1050.00, 45, 8);
                Item soap = new Item("Sunlight Soap 115g", "HH-SL-007", household, 95.00, 110.00, 200, 30);
                Item biscuits = new Item("Munchee Cream Cracker 125g", "HH-MC-008", household, 155.00, 180.00, 90, 15);

                itemRepository.saveAll(List.of(rice, dhal, sugar, oil, tea, milk, soap, biscuits));
                System.out.println(">>> Database Seeded: Default Grocery Items Created");
            }
        };
    }
}
