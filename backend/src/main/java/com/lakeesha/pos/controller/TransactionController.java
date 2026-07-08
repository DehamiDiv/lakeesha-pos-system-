package com.lakeesha.pos.controller;

import com.lakeesha.pos.dto.CheckoutRequest;
import com.lakeesha.pos.model.Item;
import com.lakeesha.pos.model.StockLog;
import com.lakeesha.pos.model.Transaction;
import com.lakeesha.pos.model.TransactionItem;
import com.lakeesha.pos.repository.ItemRepository;
import com.lakeesha.pos.repository.StockLogRepository;
import com.lakeesha.pos.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private ItemRepository itemRepository;

    @Autowired
    private StockLogRepository stockLogRepository;

    @GetMapping
    public List<Transaction> getTransactions() {
        return transactionRepository.findAllByOrderByTimestampDesc();
    }

    @PostMapping("/checkout")
    @Transactional // Ensure atomic operations so stock and transaction are saved together
    public ResponseEntity<?> checkout(@RequestBody CheckoutRequest request, Authentication authentication) {
        if (request.getItems() == null || request.getItems().isEmpty()) {
            return ResponseEntity.badRequest().body("Error: Cart is empty!");
        }

        double subtotal = 0.0;
        String cashierName = authentication.getName();
        LocalDateTime now = LocalDateTime.now();

        // 1. Create Transaction shell
        Transaction transaction = new Transaction(
                0.0,
                request.getDiscount() != null ? request.getDiscount() : 0.0,
                0.0,
                0.0,
                request.getPaymentMethod(),
                now,
                cashierName
        );

        // 2. Iterate and validate cart items
        for (CheckoutRequest.CartItem cartItem : request.getItems()) {
            Item item = itemRepository.findById(cartItem.getItemId())
                    .orElseThrow(() -> new RuntimeException("Item not found with id: " + cartItem.getItemId()));

            // Validation: Check stock levels
            if (item.getStock() < cartItem.getQuantity()) {
                return ResponseEntity.badRequest().body("Error: Insufficient stock for item '" + item.getName() + "'! Available: " + item.getStock());
            }

            // Deduct inventory
            int oldStock = item.getStock();
            item.setStock(oldStock - cartItem.getQuantity());
            itemRepository.save(item);

            // Log stock deduction
            StockLog log = new StockLog(
                    item,
                    -cartItem.getQuantity(),
                    "sale",
                    "Checkout Sale Invoice",
                    now,
                    cashierName
            );
            stockLogRepository.save(log);

            // Create transaction line item
            TransactionItem transactionItem = new TransactionItem(
                    item,
                    item.getName(),
                    cartItem.getQuantity(),
                    item.getSellingPrice(),
                    item.getCostPrice()
            );

            transaction.addItem(transactionItem);
            subtotal += item.getSellingPrice() * cartItem.getQuantity();
        }

        // 3. Compute totals
        double discount = transaction.getDiscount();
        double taxableAmount = Math.max(0.0, subtotal - discount);
        double tax = taxableAmount * 0.08; // 8% sales tax
        double total = taxableAmount + tax;

        transaction.setSubtotal(subtotal);
        transaction.setTax(tax);
        transaction.setTotal(total);

        // 4. Save and return transaction receipt
        Transaction savedTransaction = transactionRepository.save(transaction);
        return ResponseEntity.ok(savedTransaction);
    }

    @GetMapping("/dashboard-stats")
    public ResponseEntity<?> getDashboardStats() {
        List<Transaction> transactions = transactionRepository.findAll();
        List<Item> items = itemRepository.findAll();

        double totalSales = 0.0;
        double totalCost = 0.0;

        for (Transaction tx : transactions) {
            totalSales += tx.getTotal();
            for (TransactionItem item : tx.getItems()) {
                totalCost += item.getCostPrice() * item.getQuantity();
            }
        }

        // Profit is sales (net of discount, before tax or total)
        // Profit = total revenue - total cost of goods sold
        double totalProfit = Math.max(0.0, totalSales - totalCost);

        long lowStockCount = items.stream()
                .filter(item -> item.getStock() <= item.getMinStock())
                .count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalSales", totalSales);
        stats.put("totalProfit", totalProfit);
        stats.put("totalTransactions", transactions.size());
        stats.put("lowStockCount", lowStockCount);

        return ResponseEntity.ok(stats);
    }
}
