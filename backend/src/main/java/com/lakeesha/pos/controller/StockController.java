package com.lakeesha.pos.controller;

import com.lakeesha.pos.model.Item;
import com.lakeesha.pos.model.StockLog;
import com.lakeesha.pos.repository.ItemRepository;
import com.lakeesha.pos.repository.StockLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/stock")
public class StockController {

    @Autowired
    private ItemRepository itemRepository;

    @Autowired
    private StockLogRepository stockLogRepository;

    // Retrieve full audit log trail
    @GetMapping("/logs")
    public List<StockLog> getStockLogs() {
        return stockLogRepository.findAllByOrderByTimestampDesc();
    }

    // Adjust or set inventory stock level
    @PostMapping("/adjust")
    public ResponseEntity<?> adjustStock(@RequestBody StockAdjustRequest request, Authentication authentication) {
        Item item = itemRepository.findById(request.getItemId())
                .orElseThrow(() -> new RuntimeException("Item not found with id: " + request.getItemId()));

        int quantityChange;
        int oldStock = item.getStock();

        if ("set".equalsIgnoreCase(request.getType())) {
            // Absolute set
            quantityChange = request.getQuantity() - oldStock;
            item.setStock(request.getQuantity());
        } else {
            // Relative adjust
            quantityChange = request.getQuantity();
            item.setStock(oldStock + quantityChange);
        }

        // Prevent negative stock levels
        if (item.getStock() < 0) {
            return ResponseEntity.badRequest().body("Error: Stock levels cannot drop below 0!");
        }

        itemRepository.save(item);

        // Save audit trail log
        StockLog log = new StockLog(
                item,
                quantityChange,
                request.getType().toLowerCase(),
                request.getNote(),
                LocalDateTime.now(),
                authentication.getName()
        );
        stockLogRepository.save(log);

        return ResponseEntity.ok(item);
    }

    // Request payload wrapper class
    public static class StockAdjustRequest {
        private Long itemId;
        private Integer quantity;
        private String type; // "set" or "adjust"
        private String note;

        public Long getItemId() { return itemId; }
        public void setItemId(Long itemId) { this.itemId = itemId; }

        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }

        public String getType() { return type; }
        public void setType(String type) { this.type = type; }

        public String getNote() { return note; }
        public void setNote(String note) { this.note = note; }
    }
}
