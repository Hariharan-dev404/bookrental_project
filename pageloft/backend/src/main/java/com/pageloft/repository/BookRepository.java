package com.pageloft.repository;

import com.pageloft.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BookRepository extends JpaRepository<Book, Long> {
    boolean existsByTitleAndAuthor(String title, String author);
    List<Book> findByGenreIgnoreCase(String genre);

    @Query("SELECT b FROM Book b WHERE " +
           "(:genre IS NULL OR :genre = '' OR LOWER(b.genre) = LOWER(:genre)) AND " +
           "(:search IS NULL OR :search = '' OR LOWER(b.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(b.author) LIKE LOWER(CONCAT('%', :search, '%'))) AND " +
           "(:inStockOnly = false OR b.stock > 0)")
    List<Book> searchBooks(@Param("genre") String genre,
                           @Param("search") String search,
                           @Param("inStockOnly") boolean inStockOnly);
}
