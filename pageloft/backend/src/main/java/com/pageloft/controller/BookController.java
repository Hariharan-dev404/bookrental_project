package com.pageloft.controller;

import com.pageloft.entity.Book;
import com.pageloft.repository.BookRepository;
import com.pageloft.service.FileStorageService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/books")
public class BookController {

    private final BookRepository bookRepository;
    private final FileStorageService fileStorageService;

    public BookController(BookRepository bookRepository, FileStorageService fileStorageService) {
        this.bookRepository = bookRepository;
        this.fileStorageService = fileStorageService;
    }

    @GetMapping
    public List<Book> getBooks(
            @RequestParam(required = false) String genre,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "false") boolean inStockOnly) {
        return bookRepository.searchBooks(genre, search, inStockOnly);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Book> getBook(@PathVariable Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Book not found"));
        return ResponseEntity.ok(book);
    }

    @PostMapping(consumes = {"multipart/form-data"})
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Book> createBook(
            @RequestParam String title,
            @RequestParam String author,
            @RequestParam String genre,
            @RequestParam BigDecimal price,
            @RequestParam(defaultValue = "0.00") BigDecimal rentalPrice,
            @RequestParam(defaultValue = "0") Integer stock,
            @RequestParam String description,
            @RequestParam(required = false) MultipartFile image,
            @RequestParam(required = false) MultipartFile image1,
            @RequestParam(required = false) MultipartFile image2,
            @RequestParam(required = false) MultipartFile image3,
            @RequestParam(required = false) MultipartFile image4,
            @RequestParam(required = false) MultipartFile image5) {

        Book book = new Book();
        book.setTitle(title);
        book.setAuthor(author);
        book.setGenre(genre);
        book.setPrice(price);
        book.setRentalPrice(rentalPrice);
        book.setStock(stock);
        book.setDescription(description);
        book.setStatus(stock > 0 ? Book.BookStatus.AVAILABLE : Book.BookStatus.SOLD);

        if (image != null && !image.isEmpty()) book.setImage(fileStorageService.storeFile(image, "books"));
        if (image1 != null && !image1.isEmpty()) book.setImage1(fileStorageService.storeFile(image1, "books"));
        if (image2 != null && !image2.isEmpty()) book.setImage2(fileStorageService.storeFile(image2, "books"));
        if (image3 != null && !image3.isEmpty()) book.setImage3(fileStorageService.storeFile(image3, "books"));
        if (image4 != null && !image4.isEmpty()) book.setImage4(fileStorageService.storeFile(image4, "books"));
        if (image5 != null && !image5.isEmpty()) book.setImage5(fileStorageService.storeFile(image5, "books"));

        return ResponseEntity.ok(bookRepository.save(book));
    }

    @PutMapping(value = "/{id}", consumes = {"multipart/form-data"})
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Book> updateBook(
            @PathVariable Long id,
            @RequestParam String title,
            @RequestParam String author,
            @RequestParam String genre,
            @RequestParam BigDecimal price,
            @RequestParam BigDecimal rentalPrice,
            @RequestParam Integer stock,
            @RequestParam String description,
            @RequestParam(required = false) MultipartFile image) {

        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Book not found"));
        book.setTitle(title);
        book.setAuthor(author);
        book.setGenre(genre);
        book.setPrice(price);
        book.setRentalPrice(rentalPrice);
        book.setStock(stock);
        book.setDescription(description);
        book.setStatus(stock > 0 ? Book.BookStatus.AVAILABLE : Book.BookStatus.SOLD);

        if (image != null && !image.isEmpty()) {
            book.setImage(fileStorageService.storeFile(image, "books"));
        }
        return ResponseEntity.ok(bookRepository.save(book));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteBook(@PathVariable Long id) {
        if (!bookRepository.existsById(id)) {
            throw new IllegalArgumentException("Book not found");
        }
        bookRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Book deleted successfully"));
    }
}
