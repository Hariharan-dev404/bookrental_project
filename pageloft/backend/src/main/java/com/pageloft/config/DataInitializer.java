package com.pageloft.config;

import com.pageloft.entity.Book;
import com.pageloft.entity.Order;
import com.pageloft.entity.User;
import com.pageloft.repository.BookRepository;
import com.pageloft.repository.OrderRepository;
import com.pageloft.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final BookRepository bookRepository;
    private final OrderRepository orderRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.enabled:false}")
    private boolean seedEnabled;

    @Value("${app.seed.admin-email:admin@pageloft.test}")
    private String seedAdminEmail;

    @Value("${app.seed.admin-password:}")
    private String seedAdminPassword;

    @Value("${app.seed.user-email:testuser@pageloft.test}")
    private String seedUserEmail;

    @Value("${app.seed.user-password:}")
    private String seedUserPassword;

    public DataInitializer(UserRepository userRepository,
                           BookRepository bookRepository,
                           OrderRepository orderRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.bookRepository = bookRepository;
        this.orderRepository = orderRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled) {
            return;
        }

        seedUsers();
        seedBooks();
        seedOrders();
    }

    private void seedUsers() {
        if (seedAdminPassword != null && !seedAdminPassword.isBlank()) {
            User admin = userRepository.findByEmail(seedAdminEmail).orElseGet(User::new);
            admin.setEmail(seedAdminEmail);
            admin.setName("admin");
            admin.setPassword(passwordEncoder.encode(seedAdminPassword));
            admin.setRole(User.Role.ADMIN);
            admin.setIsActive(true);
            admin.setIsStaff(true);
            userRepository.save(admin);
        }

        if (seedUserPassword != null && !seedUserPassword.isBlank() && !userRepository.existsByEmail(seedUserEmail)) {
            User testUser = new User();
            testUser.setEmail(seedUserEmail);
            testUser.setName("Test Customer");
            testUser.setPassword(passwordEncoder.encode(seedUserPassword));
            testUser.setRole(User.Role.USER);
            testUser.setIsActive(true);
            testUser.setIsStaff(false);
            userRepository.save(testUser);
        }
    }

    private void seedBooks() {
        List<BookSeed> seeds = List.of(
            // Fiction
            new BookSeed("The Glass Observatory", "Elena Vance", "Fiction",
                "A poignant novel about a retired astronomer who discovers a hidden journal in an abandoned coastal observatory.",
                "399.00", "80.00", 12, "https://picsum.photos/seed/pageloft-1/400/600"),
            new BookSeed("Paper Lanterns Over Kyoto", "Kenji Takahashi", "Fiction",
                "Three generations of a family-run bookshop navigate love, loss, and change in postwar Kyoto.",
                "449.00", "90.00", 10, "https://picsum.photos/seed/pageloft-2/400/600"),
            new BookSeed("The Saltwater Violin", "Miriam Holloway", "Fiction",
                "An island luthier crafts one final instrument from driftwood washed ashore after a winter storm.",
                "349.00", "70.00", 8, "https://picsum.photos/seed/pageloft-3/400/600"),

            // Romance
            new BookSeed("Letters from the Rainy Cafe", "Clara Sterling", "Romance",
                "Two strangers keep exchanging handwritten notes inside a battered copy of poetry left at a corner cafe.",
                "299.00", "65.00", 14, "https://picsum.photos/seed/pageloft-4/400/600"),
            new BookSeed("Autumn in Cinnamon Lane", "Nadia Kapoor", "Romance",
                "A pastry chef and a rival botanical illustrator team up to save a historic neighborhood market.",
                "329.00", "75.00", 11, "https://picsum.photos/seed/pageloft-5/400/600"),

            // Fantasy
            new BookSeed("Chronicles of the Ember Crown", "Rowan Blackwood", "Fantasy",
                "A young mapmaker uncovers a forgotten continent where magic is bound to living starlight.",
                "549.00", "110.00", 10, "https://picsum.photos/seed/pageloft-6/400/600"),
            new BookSeed("The Clockwork Archipelago", "Soren Lindqvist", "Fantasy",
                "Airship navigators race across floating brass islands to prevent an ancient sky-engine from failing.",
                "499.00", "100.00", 9, "https://picsum.photos/seed/pageloft-7/400/600"),

            // Mystery
            new BookSeed("Murder at Briarwood Manor", "Arthur Pendelton", "Mystery",
                "When a collector vanishes during a snowed-in weekend, every guest holds a key to the locked study.",
                "379.00", "80.00", 10, "https://picsum.photos/seed/pageloft-8/400/600"),
            new BookSeed("The Midnight Archive", "freya Mercer", "Mystery",
                "A municipal archivist stumbles upon a 40-year-old cold case hidden inside misfiled city blueprints.",
                "399.00", "85.00", 7, "https://picsum.photos/seed/pageloft-9/400/600"),

            // Thriller
            new BookSeed("Zero Signal", "Marcus Thorne", "Thriller",
                "A cybersecurity analyst has twelve hours to trace a phantom satellite broadcast before the grid goes dark.",
                "429.00", "90.00", 12, "https://picsum.photos/seed/pageloft-10/400/600"),
            new BookSeed("The Seventh Passenger", "Victor Alvarez", "Thriller",
                "A night-train conductor realizes one of the passengers on the manifest boarded under a dead man's name.",
                "389.00", "80.00", 9, "https://picsum.photos/seed/pageloft-11/400/600"),

            // Self-Help
            new BookSeed("Quiet Momentum", "Dr. Maya Lin", "Self-Help",
                "Practical frameworks for building sustainable daily habits without burnout or rigid schedules.",
                "349.00", "75.00", 15, "https://picsum.photos/seed/pageloft-12/400/600"),
            new BookSeed("The Clarity Compass", "Julian Brooks", "Self-Help",
                "Decision-making mental models for navigating career transitions, creative blocks, and deep work.",
                "399.00", "80.00", 10, "https://picsum.photos/seed/pageloft-13/400/600"),

            // Science
            new BookSeed("Deep Ocean Horizons", "Dr. Aris Thorne", "Science",
                "An accessible journey into bioluminescent ecosystems and the unexplored trenches of Earth's oceans.",
                "479.00", "95.00", 8, "https://picsum.photos/seed/pageloft-14/400/600"),
            new BookSeed("The Quantum Garden", "Prof. Priya Nair", "Science",
                "How quantum mechanics shapes everything from photosynthesis to next-generation sensors.",
                "529.00", "105.00", 10, "https://picsum.photos/seed/pageloft-15/400/600"),

            // Technology
            new BookSeed("Designing Resilient Systems", "Liam O'Connor", "Technology",
                "A hands-on guide to distributed architectures, fault tolerance, and observability in modern cloud apps.",
                "599.00", "120.00", 10, "https://picsum.photos/seed/pageloft-16/400/600"),
            new BookSeed("Practical Machine Intelligence", "Ananya Deshmukh", "Technology",
                "From linear models to transformer fine-tuning: real-world engineering patterns for ML systems.",
                "649.00", "130.00", 9, "https://picsum.photos/seed/pageloft-17/400/600"),

            // Education
            new BookSeed("Foundations of Applied Mathematics", "Prof. David Chen", "Education",
                "Clear explanations and worked problems covering calculus, linear algebra, and probability.",
                "459.00", "90.00", 14, "https://picsum.photos/seed/pageloft-18/400/600"),
            new BookSeed("Academic Writing & Research", "Dr. Hannah Abbott", "Education",
                "A structured handbook for literature reviews, citationcraft, and persuasive scholarly arguments.",
                "359.00", "75.00", 12, "https://picsum.photos/seed/pageloft-19/400/600"),

            // History
            new BookSeed("Silk Roads of the Monsoon", "Rohan Sen", "History",
                "How seasonal winds connected port cities from East Africa to Southeast Asia for over a millennium.",
                "499.00", "100.00", 10, "https://picsum.photos/seed/pageloft-20/400/600"),
            new BookSeed("The Printing Press Revolution", "Beatrice Novak", "History",
                "The untold story of early typefounders, smugglers, and pamphlets that reshaped European thought.",
                "449.00", "90.00", 8, "https://picsum.photos/seed/pageloft-21/400/600"),
            new BookSeed("Cities of Stone and Bronze", "Tariq Al-Mansoor", "History",
                "Archaeological discoveries that illuminate daily life in ancient Mesopotamian and Indus trade hubs.",
                "519.00", "105.00", 7, "https://picsum.photos/seed/pageloft-22/400/600")
        );

        for (BookSeed seed : seeds) {
            if (!bookRepository.existsByTitleAndAuthor(seed.title, seed.author)) {
                Book book = new Book();
                book.setTitle(seed.title);
                book.setAuthor(seed.author);
                book.setGenre(seed.genre);
                book.setDescription(seed.description);
                book.setPrice(new BigDecimal(seed.price));
                book.setRentalPrice(new BigDecimal(seed.rentalPrice));
                book.setStock(seed.stock);
                book.setImage(seed.image);
                book.setStatus(Book.BookStatus.AVAILABLE);
                bookRepository.save(book);
            }
        }
    }

    private void seedOrders() {
        User testUser = userRepository.findByEmail("testuser@pageloft.test").orElse(null);
        if (testUser == null) {
            return;
        }

        List<Book> books = bookRepository.findAll();
        if (books.size() < 8) {
            return;
        }

        LocalDate today = LocalDate.now();

        // 1. Successful purchase order
        createOrderIfMissing("SEED-TEST-BUY-SUCCESS-001", testUser, books.get(0),
            Order.OrderType.BUY, 1, null, today.minusDays(10), null,
            BigDecimal.ZERO, BigDecimal.ZERO, books.get(0).getPrice(),
            Order.PaymentStatus.SUCCESS, Order.DeliveryStatus.SHIPPED,
            Order.RefundStatus.PENDING, null, "SEED-TRK-1001");

        // 2. Pending purchase order
        createOrderIfMissing("SEED-TEST-BUY-PENDING-002", testUser, books.get(1),
            Order.OrderType.BUY, 1, null, null, null,
            BigDecimal.ZERO, BigDecimal.ZERO, books.get(1).getPrice(),
            Order.PaymentStatus.PENDING, Order.DeliveryStatus.PENDING,
            Order.RefundStatus.PENDING, null, null);

        // 3. Successful rental order (confirmed, awaiting shipment)
        createOrderIfMissing("SEED-TEST-RENT-CONFIRMED-003", testUser, books.get(2),
            Order.OrderType.RENT, 1, 15, today.plusDays(1), today.plusDays(16),
            books.get(2).getRentalPrice(), new BigDecimal("200.00"),
            books.get(2).getRentalPrice().add(new BigDecimal("200.00")),
            Order.PaymentStatus.SUCCESS, Order.DeliveryStatus.PENDING,
            Order.RefundStatus.PENDING, Order.RentalStatus.CONFIRMED, null);

        // 4. Active rental
        createOrderIfMissing("SEED-TEST-RENT-ACTIVE-004", testUser, books.get(3),
            Order.OrderType.RENT, 1, 30, today.minusDays(5), today.plusDays(25),
            books.get(3).getRentalPrice(), new BigDecimal("200.00"),
            books.get(3).getRentalPrice().add(new BigDecimal("200.00")),
            Order.PaymentStatus.SUCCESS, Order.DeliveryStatus.SHIPPED,
            Order.RefundStatus.PENDING, Order.RentalStatus.ACTIVE, "SEED-TRK-1004");

        // 5. Completed rental (returned and deposit refunded)
        createOrderIfMissing("SEED-TEST-RENT-COMPLETED-005", testUser, books.get(4),
            Order.OrderType.RENT, 1, 7, today.minusDays(20), today.minusDays(13),
            books.get(4).getRentalPrice(), new BigDecimal("200.00"),
            books.get(4).getRentalPrice().add(new BigDecimal("200.00")),
            Order.PaymentStatus.SUCCESS, Order.DeliveryStatus.SHIPPED,
            Order.RefundStatus.COMPLETED, Order.RentalStatus.COMPLETED, "SEED-TRK-1005");

        // 6. Rental awaiting return
        createOrderIfMissing("SEED-TEST-RENT-RETURN-006", testUser, books.get(5),
            Order.OrderType.RENT, 1, 15, today.minusDays(16), today.minusDays(1),
            books.get(5).getRentalPrice(), new BigDecimal("200.00"),
            books.get(5).getRentalPrice().add(new BigDecimal("200.00")),
            Order.PaymentStatus.SUCCESS, Order.DeliveryStatus.SHIPPED,
            Order.RefundStatus.PENDING, Order.RentalStatus.RETURN_PENDING, "SEED-TRK-1006");

        // 7. Rental with pending refundable deposit
        createOrderIfMissing("SEED-TEST-RENT-REFUND-007", testUser, books.get(6),
            Order.OrderType.RENT, 1, 7, today.minusDays(10), today.minusDays(3),
            books.get(6).getRentalPrice(), new BigDecimal("200.00"),
            books.get(6).getRentalPrice().add(new BigDecimal("200.00")),
            Order.PaymentStatus.SUCCESS, Order.DeliveryStatus.SHIPPED,
            Order.RefundStatus.PENDING, Order.RentalStatus.REFUND_PENDING, "SEED-TRK-1007");

        // 8. Payment awaiting verification
        createOrderIfMissing("SEED-TEST-RENT-PAYWAIT-008", testUser, books.get(7),
            Order.OrderType.RENT, 1, 15, null, null,
            books.get(7).getRentalPrice(), new BigDecimal("200.00"),
            books.get(7).getRentalPrice().add(new BigDecimal("200.00")),
            Order.PaymentStatus.PENDING, Order.DeliveryStatus.PENDING,
            Order.RefundStatus.PENDING, Order.RentalStatus.PAYMENT_PENDING, null);
    }

    private void createOrderIfMissing(String transactionId,
                                      User user,
                                      Book book,
                                      Order.OrderType orderType,
                                      int quantity,
                                      Integer rentalDuration,
                                      LocalDate deliveryDate,
                                      LocalDate returnDate,
                                      BigDecimal rentalFee,
                                      BigDecimal depositAmount,
                                      BigDecimal totalAmount,
                                      Order.PaymentStatus paymentStatus,
                                      Order.DeliveryStatus deliveryStatus,
                                      Order.RefundStatus refundStatus,
                                      Order.RentalStatus rentalStatus,
                                      String trackingId) {
        if (orderRepository.existsByTransactionId(transactionId)) {
            return;
        }
        Order order = new Order();
        order.setUser(user);
        order.setBook(book);
        order.setUserName(user.getName());
        order.setAddress("42 Maplewood Avenue, Indiranagar");
        order.setPincode("560038");
        order.setCity("Bengaluru");
        order.setState("Karnataka");
        order.setOrderType(orderType);
        order.setQuantity(quantity);
        order.setRentalDuration(rentalDuration);
        order.setDeliveryDate(deliveryDate);
        order.setReturnDate(returnDate);
        order.setRentalFee(rentalFee);
        order.setDepositAmount(depositAmount);
        order.setTotalAmount(totalAmount);
        order.setPaymentMethod("UPI");
        order.setPaymentStatus(paymentStatus);
        order.setTransactionId(transactionId);
        order.setDeliveryStatus(deliveryStatus);
        order.setTrackingId(trackingId);
        order.setRefundStatus(refundStatus);
        order.setRentalStatus(rentalStatus);
        orderRepository.save(order);
    }

    private record BookSeed(
        String title,
        String author,
        String genre,
        String description,
        String price,
        String rentalPrice,
        int stock,
        String image
    ) {}
}
