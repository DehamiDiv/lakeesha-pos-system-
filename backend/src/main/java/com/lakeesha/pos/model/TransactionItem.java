package com.lakeesha.pos.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "transaction_items")
public class TransactionItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "transaction_id", nullable = false)
    @JsonIgnore // Prevent JSON serialization circular loops
    private Transaction transaction;

    @ManyToOne(optional = false)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    @Column(nullable = false)
    private String name; // Saved item name at checkout time

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false)
    private Double price; // Selling price at checkout time

    @Column(name = "cost_price", nullable = false)
    private Double costPrice; // Cost price at checkout time for profitability metrics

    // Constructors
    public TransactionItem() {}

    public TransactionItem(Item item, String name, Integer quantity, Double price, Double costPrice) {
        this.item = item;
        this.name = name;
        this.quantity = quantity;
        this.price = price;
        this.costPrice = costPrice;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Transaction getTransaction() { return transaction; }
    public void setTransaction(Transaction transaction) { this.transaction = transaction; }

    public Item getItem() { return item; }
    public void setItem(Item item) { this.item = item; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public Double getPrice() { return price; }
    public void setPrice(Double price) { this.price = price; }

    public Double getCostPrice() { return costPrice; }
    public void setCostPrice(Double costPrice) { this.costPrice = costPrice; }
}
