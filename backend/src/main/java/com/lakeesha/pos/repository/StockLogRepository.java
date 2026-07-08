package com.lakeesha.pos.repository;

import com.lakeesha.pos.model.StockLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface StockLogRepository extends JpaRepository<StockLog, Long> {
    List<StockLog> findByItemIdOrderByTimestampDesc(Long itemId);
    List<StockLog> findAllByOrderByTimestampDesc();
}
