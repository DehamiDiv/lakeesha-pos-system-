package com.lakeesha.pos.repository;

import com.lakeesha.pos.model.Item;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ItemRepository extends JpaRepository<Item, Long> {
    Optional<Item> findBySku(String sku);
    Boolean existsBySku(String sku);
    List<Item> findByCategoryId(Long categoryId);
}
