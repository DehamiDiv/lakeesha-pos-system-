package com.lakeesha.pos.controller;

import com.lakeesha.pos.model.Item;
import com.lakeesha.pos.model.ItemCategory;
import com.lakeesha.pos.model.StockLog;
import com.lakeesha.pos.repository.ItemCategoryRepository;
import com.lakeesha.pos.repository.ItemRepository;
import com.lakeesha.pos.repository.StockLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/items")
public class ItemController {

    @Autowired
    private ItemRepository itemRepository;

    @Autowired
    private ItemCategoryRepository categoryRepository;

    @Autowired
    private StockLogRepository stockLogRepository;

    @GetMapping
    public List<Item> getAllItems() {
        return itemRepository.findAll();
    }

    @PostMapping
    @PreAuthorize("hasAuthority('admin')")
    public ResponseEntity<?> createItem(@RequestBody Item itemDetails, Authentication authentication) {
        if (itemRepository.existsBySku(itemDetails.getSku())) {
            return ResponseEntity.badRequest().body("Error: SKU already exists!");
        }

        ItemCategory category = categoryRepository.findById(itemDetails.getCategory().getId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        Item item = new Item(
                itemDetails.getName(),
                itemDetails.getSku(),
                category,
                itemDetails.getCostPrice(),
                itemDetails.getSellingPrice(),
                itemDetails.getStock(),
                itemDetails.getMinStock()
        );

        Item savedItem = itemRepository.save(item);

        // Auto log initial stock quantity if positive
        if (savedItem.getStock() > 0) {
            StockLog initialLog = new StockLog(
                    savedItem,
                    savedItem.getStock(),
                    "set",
                    "Initial stock intake during product creation",
                    LocalDateTime.now(),
                    authentication.getName()
            );
            stockLogRepository.save(initialLog);
        }

        return ResponseEntity.ok(savedItem);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('admin')")
    public ResponseEntity<?> updateItem(@PathVariable Long id, @RequestBody Item itemDetails) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Item not found with id: " + id));

        ItemCategory category = categoryRepository.findById(itemDetails.getCategory().getId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        item.setName(itemDetails.getName());
        item.setSku(itemDetails.getSku());
        item.setCategory(category);
        item.setCostPrice(itemDetails.getCostPrice());
        item.setSellingPrice(itemDetails.getSellingPrice());
        item.setMinStock(itemDetails.getMinStock());

        // Note: Stock levels should be adjusted using the /api/stock endpoints, not direct PUT edits!
        // This preserves the audit trail constraints.

        Item updated = itemRepository.save(item);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('admin')")
    public ResponseEntity<?> deleteItem(@PathVariable Long id) {
        Item item = itemRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Item not found with id: " + id));

        itemRepository.delete(item);
        return ResponseEntity.ok("Item deleted successfully!");
    }
}
