package com.pageloft.repository;

import com.pageloft.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    boolean existsByTransactionId(String transactionId);
    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<Order> findAllByOrderByCreatedAtDesc();
    List<Order> findByOrderTypeOrderByCreatedAtDesc(Order.OrderType orderType);
    long countByPaymentStatus(Order.PaymentStatus status);
    long countByOrderTypeAndRentalStatusIn(Order.OrderType orderType, List<Order.RentalStatus> statuses);
    long countByOrderTypeAndReturnDateBeforeAndRentalStatusNotIn(Order.OrderType orderType, LocalDate date, List<Order.RentalStatus> excludedStatuses);
    long countByOrderTypeAndRefundStatusAndPaymentStatus(Order.OrderType orderType, Order.RefundStatus refundStatus, Order.PaymentStatus paymentStatus);
}
