package com.pageloft.controller;

import com.pageloft.entity.Book;
import com.pageloft.entity.Order;
import com.pageloft.entity.User;
import com.pageloft.repository.BookRepository;
import com.pageloft.repository.OrderRepository;
import com.pageloft.repository.UserRepository;
import com.pageloft.service.EmailService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final OrderRepository orderRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    public AdminController(OrderRepository orderRepository, BookRepository bookRepository,
                           UserRepository userRepository, EmailService emailService) {
        this.orderRepository = orderRepository;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> getDashboard() {
        long totalBooks = bookRepository.count();
        long totalUsers = userRepository.count();
        long totalOrders = orderRepository.count();
        long pendingPayments = orderRepository.countByPaymentStatus(Order.PaymentStatus.PENDING);
        long successfulPayments = orderRepository.countByPaymentStatus(Order.PaymentStatus.SUCCESS);
        long activeRentals = orderRepository.countByOrderTypeAndRentalStatusIn(
                Order.OrderType.RENT,
                List.of(Order.RentalStatus.CONFIRMED, Order.RentalStatus.SHIPPED, Order.RentalStatus.ACTIVE)
        );
        long overdueRentals = orderRepository.countByOrderTypeAndReturnDateBeforeAndRentalStatusNotIn(
                Order.OrderType.RENT,
                LocalDate.now(),
                List.of(Order.RentalStatus.RETURNED, Order.RentalStatus.COMPLETED)
        );
        long pendingRefunds = orderRepository.countByOrderTypeAndRefundStatusAndPaymentStatus(
                Order.OrderType.RENT, Order.RefundStatus.PENDING, Order.PaymentStatus.SUCCESS
        );

        return Map.of(
                "totalBooks", totalBooks,
                "totalUsers", totalUsers,
                "totalOrders", totalOrders,
                "pendingPayments", pendingPayments,
                "successfulPayments", successfulPayments,
                "activeRentals", activeRentals,
                "overdueRentals", overdueRentals,
                "pendingRefunds", pendingRefunds
        );
    }

    @GetMapping("/orders")
    public List<Order> getAllOrders(@RequestParam(required = false) String orderType) {
        if (orderType != null && !orderType.isBlank()) {
            return orderRepository.findByOrderTypeOrderByCreatedAtDesc(Order.OrderType.valueOf(orderType.toUpperCase()));
        }
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping("/orders/{id}/verify-payment")
    @Transactional
    public ResponseEntity<Order> verifyPayment(@PathVariable Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));

        if (order.getPaymentStatus() == Order.PaymentStatus.SUCCESS) {
            throw new IllegalStateException("Payment is already verified");
        }

        Book book = order.getBook();
        if (book.getStock() < order.getQuantity()) {
            throw new IllegalStateException("Insufficient stock to fulfill order");
        }

        book.setStock(book.getStock() - order.getQuantity());
        if (book.getStock() <= 0) {
            book.setStatus(Book.BookStatus.SOLD);
        }
        bookRepository.save(book);

        order.setPaymentStatus(Order.PaymentStatus.SUCCESS);
        if (order.getOrderType() == Order.OrderType.RENT) {
            int duration = order.getRentalDuration() != null ? order.getRentalDuration() : 7;
            order.setDeliveryDate(LocalDate.now().plusDays(3));
            order.setReturnDate(order.getDeliveryDate().plusDays(duration));
            order.setRentalStatus(Order.RentalStatus.CONFIRMED);
        } else {
            order.setDeliveryDate(LocalDate.now().plusDays(4));
        }

        Order saved = orderRepository.save(order);

        if (order.getUser() != null) {
            String msg = order.getOrderType() == Order.OrderType.RENT
                    ? "Dear " + order.getUserName() + ",\n\nYour rental payment is verified!\nEstimated Delivery: " + order.getDeliveryDate() +
                      "\nExpected Return Date: " + order.getReturnDate() + "\nReturn Address: PageLoft Library, 335, Groove Street, Chennai, Tamil Nadu, India.\n\nYour deposit will be refunded after we receive the book in good condition."
                    : "Dear " + order.getUserName() + ",\n\nYour purchase payment is verified!\nEstimated Delivery: " + order.getDeliveryDate() + "\n\nThank you for shopping with PageLoft!";
            emailService.sendEmail(order.getUser().getEmail(),
                    order.getOrderType() == Order.OrderType.RENT ? "Book Rental Confirmed - PageLoft" : "Order Confirmed - PageLoft",
                    msg);
        }

        return ResponseEntity.ok(saved);
    }

    @PostMapping("/orders/{id}/reject-payment")
    public ResponseEntity<Order> rejectPayment(@PathVariable Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        if (order.getPaymentStatus() == Order.PaymentStatus.SUCCESS) {
            throw new IllegalStateException("Cannot reject an already verified payment");
        }
        order.setPaymentStatus(Order.PaymentStatus.REJECTED);
        Order saved = orderRepository.save(order);

        if (order.getUser() != null) {
            emailService.sendEmail(order.getUser().getEmail(), "Payment Rejected - PageLoft",
                    "Dear " + order.getUserName() + ",\n\nYour payment for Order #" + order.getId() + " could not be verified and was rejected. Please contact PageLoft support.");
        }
        return ResponseEntity.ok(saved);
    }

    @PostMapping("/orders/{id}/tracking")
    public ResponseEntity<Order> updateTracking(@PathVariable Long id, @RequestBody Map<String, String> req) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        String trackingId = req.get("trackingId");
        order.setTrackingId(trackingId);
        order.setDeliveryStatus(Order.DeliveryStatus.SHIPPED);
        if (order.getOrderType() == Order.OrderType.RENT && order.getRentalStatus() == Order.RentalStatus.CONFIRMED) {
            order.setRentalStatus(Order.RentalStatus.ACTIVE);
        }
        return ResponseEntity.ok(orderRepository.save(order));
    }

    @PostMapping("/orders/{id}/confirm-return")
    @Transactional
    public ResponseEntity<Order> confirmReturn(@PathVariable Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        if (order.getOrderType() != Order.OrderType.RENT) {
            throw new IllegalArgumentException("Only rental orders can be returned");
        }
        if (order.getRentalStatus() == Order.RentalStatus.RETURNED || order.getRentalStatus() == Order.RentalStatus.COMPLETED) {
            throw new IllegalStateException("Rental return already confirmed");
        }

        order.setRentalStatus(Order.RentalStatus.RETURNED);
        Book book = order.getBook();
        book.setStock(book.getStock() + order.getQuantity());
        book.setStatus(Book.BookStatus.AVAILABLE);
        bookRepository.save(book);

        return ResponseEntity.ok(orderRepository.save(order));
    }

    @PostMapping("/orders/{id}/refund")
    public ResponseEntity<Order> refundDeposit(@PathVariable Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));
        if (order.getOrderType() != Order.OrderType.RENT) {
            throw new IllegalArgumentException("Only rental orders have refundable deposits");
        }
        if (order.getRefundStatus() == Order.RefundStatus.COMPLETED) {
            throw new IllegalStateException("Deposit already refunded");
        }

        order.setRefundStatus(Order.RefundStatus.COMPLETED);
        order.setRentalStatus(Order.RentalStatus.COMPLETED);
        Order saved = orderRepository.save(order);

        if (order.getUser() != null) {
            emailService.sendEmail(order.getUser().getEmail(), "Security Deposit Refunded - PageLoft",
                    "Dear " + order.getUserName() + ",\n\nYour refundable security deposit of Rs. " + order.getDepositAmount() + " for Order #" + order.getId() + " has been refunded.\n\nThank you for using PageLoft!");
        }
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<User> toggleUserStatus(@PathVariable Long id, Authentication authentication) {
        User target = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (target.getEmail().equals(authentication.getName())) {
            throw new IllegalArgumentException("You cannot deactivate your own admin account");
        }
        target.setIsActive(!Boolean.TRUE.equals(target.getIsActive()));
        return ResponseEntity.ok(userRepository.save(target));
    }
}
