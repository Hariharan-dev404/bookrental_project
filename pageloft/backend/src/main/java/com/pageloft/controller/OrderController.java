package com.pageloft.controller;

import com.pageloft.entity.Book;
import com.pageloft.entity.Order;
import com.pageloft.entity.User;
import com.pageloft.repository.BookRepository;
import com.pageloft.repository.OrderRepository;
import com.pageloft.repository.UserRepository;
import com.pageloft.service.EmailService;
import com.pageloft.service.FileStorageService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderRepository orderRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;
    private final EmailService emailService;

    @Value("${app.admin.email:}")
    private String adminEmail;

    public OrderController(OrderRepository orderRepository, BookRepository bookRepository,
                           UserRepository userRepository, FileStorageService fileStorageService,
                           EmailService emailService) {
        this.orderRepository = orderRepository;
        this.bookRepository = bookRepository;
        this.userRepository = userRepository;
        this.fileStorageService = fileStorageService;
        this.emailService = emailService;
    }

    @GetMapping
    public List<Order> getMyOrders(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Order> getOrder(@PathVariable Long id, Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Order not found"));

        if (!user.getRole().equals(User.Role.ADMIN) &&
            (order.getUser() == null || !order.getUser().getId().equals(user.getId()))) {
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.ok(order);
    }

    @PostMapping(consumes = {"multipart/form-data"})
    @Transactional
    public ResponseEntity<Order> createOrder(
            Authentication authentication,
            @RequestParam Long bookId,
            @RequestParam String orderType,
            @RequestParam(defaultValue = "1") Integer quantity,
            @RequestParam(required = false) Integer rentalDuration,
            @RequestParam String userName,
            @RequestParam String address,
            @RequestParam String pincode,
            @RequestParam String city,
            @RequestParam String state,
            @RequestParam(required = false) String transactionId,
            @RequestParam(required = false) MultipartFile paymentScreenshot) {

        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new IllegalArgumentException("Book not found"));

        Order.OrderType type = Order.OrderType.valueOf(orderType.toUpperCase());
        int finalQty = (type == Order.OrderType.RENT) ? 1 : (quantity != null ? quantity : 1);
        if (finalQty <= 0) {
            return ResponseEntity.badRequest().body(Map.of("error", "Quantity must be at least 1"));
        }
        if (transactionId == null || transactionId.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "UPI Transaction ID is required"));
        }
        if (orderRepository.existsByTransactionId(transactionId.trim())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Duplicate UPI Transaction ID. This transaction has already been submitted."));
        }

        if (finalQty <= 0 || finalQty > book.getStock()) {
            throw new IllegalArgumentException("Not enough stock available");
        }

        Order order = new Order();
        order.setUser(user);
        order.setBook(book);
        order.setUserName(userName);
        order.setAddress(address);
        order.setPincode(pincode);
        order.setCity(city);
        order.setState(state);
        order.setOrderType(type);
        order.setQuantity(finalQty);
        order.setTransactionId(transactionId);
        order.setPaymentStatus(Order.PaymentStatus.PENDING);
        order.setDeliveryStatus(Order.DeliveryStatus.PENDING);
        order.setRefundStatus(Order.RefundStatus.PENDING);

        if (paymentScreenshot != null && !paymentScreenshot.isEmpty()) {
            order.setPaymentScreenshot(fileStorageService.storeFile(paymentScreenshot, "payments"));
        }

        if (type == Order.OrderType.BUY) {
            order.setRentalFee(BigDecimal.ZERO);
            order.setDepositAmount(BigDecimal.ZERO);
            order.setTotalAmount(book.getPrice().multiply(BigDecimal.valueOf(finalQty)));
        } else {
            int duration = (rentalDuration != null && rentalDuration > 0) ? rentalDuration : 7;
            BigDecimal rentalFee = (book.getRentalPrice() != null && book.getRentalPrice().compareTo(BigDecimal.ZERO) > 0)
                    ? book.getRentalPrice() : book.getPrice();
            BigDecimal deposit = book.getPrice();
            BigDecimal total = rentalFee.add(deposit);

            order.setRentalDuration(duration);
            order.setRentalFee(rentalFee);
            order.setDepositAmount(deposit);
            order.setTotalAmount(total);
            order.setDeliveryDate(LocalDate.now().plusDays(3));
            order.setReturnDate(LocalDate.now().plusDays(3 + duration));
            order.setRentalStatus(Order.RentalStatus.PAYMENT_PENDING);
        }

        Order saved = orderRepository.save(order);

        emailService.sendEmail(
                user.getEmail(),
                type == Order.OrderType.RENT ? "Book Rental Order Received - PageLoft" : "Book Purchase Order Received - PageLoft",
                "Dear " + userName + ",\n\nWe have received your " + type.name() + " order (#" + saved.getId() + ") for \"" + book.getTitle() + "\".\n" +
                "Total Amount: Rs. " + saved.getTotalAmount() + "\n" +
                "Payment Status: PENDING (awaiting admin verification).\n\nThank you for choosing PageLoft!"
        );

        if (adminEmail != null && !adminEmail.isBlank()) {
            emailService.sendEmail(
                    adminEmail,
                    "New " + type.name() + " Order #" + saved.getId() + " - PageLoft Admin Alert",
                    "A new " + type.name() + " order (#" + saved.getId() + ") has been placed.\n" +
                    "Customer: " + userName + " (" + user.getEmail() + ")\n" +
                    "Book: " + book.getTitle() + "\n" +
                    "Total Amount: Rs. " + saved.getTotalAmount() + "\n" +
                    "UPI Transaction ID: " + saved.getTransactionId() + "\n" +
                    "Payment Status: PENDING (awaiting your verification in the Admin Dashboard)."
            );
        }

        return ResponseEntity.ok(saved);
    }
}
