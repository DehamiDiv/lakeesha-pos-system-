package com.lakeesha.pos.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "stock_logs")
public class StockLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    @Column(nullable = false)
    private Integer quantity; // Negative for sale, positive for restock

    @Column(nullable = false)
    private String type; // "set", "adjust", "sale"

    @Column
    private String note;

    @Column(nullable = false)
    private LocalDateTime timestamp;

    @Column(name = "operator_name", nullable = false)
    private String operatorName; // User name who processed it

    // Constructors
    public StockLog() {}

    public StockLog(Item item, Integer quantity, String type, String note, LocalDateTime timestamp, String operatorName) {
        this.item = item;
        this.quantity = quantity;
        this.type = type;
        this.note = note;
        this.timestamp = timestamp;
        this.operatorName = operatorName;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Item getItem() { return item; }
    public void setItem(Item item) { this.item = item; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getNote() { return note; }
    public void setNote(String note) { this.note = note; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }

    public String getOperatorName() { return operatorName; }
    public void setOperatorName(String operatorName) { this.operatorName = operatorName; }
}
