package com.lakeesha.pos.dto;

import java.util.List;

public class CheckoutRequest {
    private List<CartItem> items;
    private Double discount;
    private String paymentMethod;

    public static class CartItem {
        private Long itemId;
        private Integer quantity;

        public CartItem() {}

        public CartItem(Long itemId, Integer quantity) {
            this.itemId = itemId;
            this.quantity = quantity;
        }

        public Long getItemId() { return itemId; }
        public void setItemId(Long itemId) { this.itemId = itemId; }

        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
    }

    public CheckoutRequest() {}

    public CheckoutRequest(List<CartItem> items, Double discount, String paymentMethod) {
        this.items = items;
        this.discount = discount;
        this.paymentMethod = paymentMethod;
    }

    // Getters and Setters
    public List<CartItem> getItems() { return items; }
    public void setItems(List<CartItem> items) { this.items = items; }

    public Double getDiscount() { return discount; }
    public void setDiscount(Double discount) { this.discount = discount; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
}
