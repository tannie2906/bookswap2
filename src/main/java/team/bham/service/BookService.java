package team.bham.service;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import team.bham.domain.Book;
import team.bham.repository.BookRepository;

@Service
public class BookService {

    private final BookRepository bookRepository;
    private Map<Long, Integer> viewCounts = new HashMap<>();

    public BookService(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    public void incrementViewCount(Long bookId) {
        viewCounts.put(bookId, viewCounts.getOrDefault(bookId, 0) + 1);
    }

    @Transactional(readOnly = true)
    public List<Book> findAll() {
        return bookRepository.findAll();
    }

    @Transactional
    public Book viewBook(Long id) {
        Book book = bookRepository.findById(id).orElseThrow();
        book.setViewCount(book.getViewCount() + 1);
        bookRepository.save(book);
        return book;
    }

    @Transactional(readOnly = true)
    public List<Book> findTrending() {
        List<Book> books = bookRepository.findAll();

        if (books.stream().allMatch(book -> book.getViewCount() == 0)) {
            return books.stream().limit(10).collect(Collectors.toList());
        }

        return books.stream().sorted(Comparator.comparing(Book::getViewCount).reversed()).limit(10).collect(Collectors.toList());
    }
}
