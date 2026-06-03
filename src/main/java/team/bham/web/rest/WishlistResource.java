package team.bham.web.rest;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import team.bham.domain.Book;
import team.bham.domain.User;
import team.bham.domain.Wishlist;
import team.bham.repository.BookRepository;
import team.bham.repository.UserRepository;
import team.bham.repository.WishlistRepository;
import team.bham.security.SecurityUtils;
import team.bham.web.rest.errors.BadRequestAlertException;
import tech.jhipster.web.util.HeaderUtil;
import tech.jhipster.web.util.ResponseUtil;

/**
 * REST controller for managing {@link team.bham.domain.Wishlist}.
 */
@RestController
@RequestMapping("/api")
@Transactional
public class WishlistResource {

    private final Logger log = LoggerFactory.getLogger(WishlistResource.class);

    private static final String ENTITY_NAME = "wishlist";

    @Value("${jhipster.clientApp.name}")
    private String applicationName;

    private final WishlistRepository wishlistRepository;

    private final UserRepository userRepository;

    private final BookRepository bookRepository;

    public WishlistResource(WishlistRepository wishlistRepository, UserRepository userRepository, BookRepository bookRepository) {
        this.wishlistRepository = wishlistRepository;
        this.userRepository = userRepository;
        this.bookRepository = bookRepository;
    }

    /**
     * {@code POST  /wishlists} : Create a new wishlist.
     *
     * @param wishlist the wishlist to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new wishlist, or with status {@code 400 (Bad Request)} if the wishlist has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("/wishlists")
    public ResponseEntity<Wishlist> createWishlist(@RequestBody Wishlist wishlist) throws URISyntaxException {
        log.debug("REST request to save Wishlist : {}", wishlist);
        if (wishlist.getId() != null) {
            throw new BadRequestAlertException("A new wishlist cannot already have an ID", ENTITY_NAME, "idexists");
        }
        Wishlist result = wishlistRepository.save(wishlist);
        return ResponseEntity
            .created(new URI("/api/wishlists/" + result.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, false, ENTITY_NAME, result.getId().toString()))
            .body(result);
    }

    /**
     * {@code PUT  /wishlists/:id} : Updates an existing wishlist.
     *
     * @param id the id of the wishlist to save.
     * @param wishlist the wishlist to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated wishlist,
     * or with status {@code 400 (Bad Request)} if the wishlist is not valid,
     * or with status {@code 500 (Internal Server Error)} if the wishlist couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/wishlists/{id}")
    public ResponseEntity<Wishlist> updateWishlist(
        @PathVariable(value = "id", required = false) final Long id,
        @RequestBody Wishlist wishlist
    ) throws URISyntaxException {
        log.debug("REST request to update Wishlist : {}, {}", id, wishlist);
        if (wishlist.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, wishlist.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!wishlistRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Wishlist result = wishlistRepository.save(wishlist);
        return ResponseEntity
            .ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, wishlist.getId().toString()))
            .body(result);
    }

    /**
     * {@code PATCH  /wishlists/:id} : Partial updates given fields of an existing wishlist, field will ignore if it is null
     *
     * @param id the id of the wishlist to save.
     * @param wishlist the wishlist to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated wishlist,
     * or with status {@code 400 (Bad Request)} if the wishlist is not valid,
     * or with status {@code 404 (Not Found)} if the wishlist is not found,
     * or with status {@code 500 (Internal Server Error)} if the wishlist couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/wishlists/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<Wishlist> partialUpdateWishlist(
        @PathVariable(value = "id", required = false) final Long id,
        @RequestBody Wishlist wishlist
    ) throws URISyntaxException {
        log.debug("REST request to partial update Wishlist partially : {}, {}", id, wishlist);
        if (wishlist.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, wishlist.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!wishlistRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<Wishlist> result = wishlistRepository
            .findById(wishlist.getId())
            .map(existingWishlist -> {
                if (wishlist.getTimeAdded() != null) {
                    existingWishlist.setTimeAdded(wishlist.getTimeAdded());
                }

                return existingWishlist;
            })
            .map(wishlistRepository::save);

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, wishlist.getId().toString())
        );
    }

    /**
     * {@code GET  /wishlists} : get all the wishlists.
     *
     * @param eagerload flag to eager load entities from relationships (This is applicable for many-to-many).
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of wishlists in body.
     */

    @GetMapping("/wishlists")
    public List<Wishlist> getAllWishlists(@RequestParam(required = false, defaultValue = "false") boolean eagerload) {
        log.debug("REST request to get all Wishlists");
        if (eagerload) {
            return wishlistRepository.findAllWithEagerRelationships();
        } else {
            return wishlistRepository.findAll();
        }
    }

    /**
     * {@code GET  /wishlists/:id} : get the "id" wishlist.
     *
     * @param id the id of the wishlist to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the wishlist, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/wishlists/{id}")
    public ResponseEntity<Wishlist> getWishlist(@PathVariable Long id) {
        log.debug("REST request to get Wishlist : {}", id);
        Optional<Wishlist> wishlist = wishlistRepository.findOneWithEagerRelationships(id);
        return ResponseUtil.wrapOrNotFound(wishlist);
    }

    /**
     * {@code DELETE  /wishlists/:id} : delete the "id" wishlist.
     *
     * @param id the id of the wishlist to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/wishlists/{id}")
    public ResponseEntity<Void> deleteWishlist(@PathVariable Long id) {
        log.debug("REST request to delete Wishlist : {}", id);
        wishlistRepository.deleteById(id);
        return ResponseEntity
            .noContent()
            .headers(HeaderUtil.createEntityDeletionAlert(applicationName, false, ENTITY_NAME, id.toString()))
            .build();
    }

    @PostMapping("/wishlists/add-to-wishlist")
    public ResponseEntity<Map<String, String>> addToWishlist(@RequestParam Long bookId) {
        log.debug("REST request to add a book to the wishlist: {}", bookId);

        Map<String, String> response = new HashMap<>();

        // Fetch the current user's login
        String login = SecurityUtils.getCurrentUserLogin().orElse(null);

        // Fetch the user from the repository based on the login
        Optional<User> currentUser = login != null ? userRepository.findOneWithAuthoritiesByLogin(login) : Optional.empty();

        if (currentUser.isPresent()) {
            Long userId = currentUser.get().getId();

            // Fetch the user's wishlist based on the userId
            Optional<Wishlist> userWishlist = wishlistRepository.findByUserProfileUserId(userId);

            if (userWishlist.isPresent()) {
                Wishlist wishlist = userWishlist.get();

                // Check if the book is already in the wishlist
                if (wishlist.getBooks().stream().noneMatch(book -> book.getId().equals(bookId))) {
                    // Fetch the book from the database
                    Optional<Book> optionalBook = bookRepository.findById(bookId);

                    if (optionalBook.isPresent()) {
                        Book bookToAdd = optionalBook.get();
                        wishlist.addBook(bookToAdd);
                        wishlistRepository.save(wishlist);

                        response.put("message", "Book added to the wishlist successfully");
                        return ResponseEntity.ok().body(response);
                    } else {
                        response.put("error", "Book not found");
                        return ResponseEntity.badRequest().body(response);
                    }
                } else {
                    response.put("error", "Book is already in the wishlist");
                    return ResponseEntity.badRequest().body(response);
                }
            } else {
                response.put("error", "User's wishlist not found");
                return ResponseEntity.badRequest().body(response);
            }
        } else {
            // Handle the case where the user is not authenticated
            response.put("error", "User not authenticated");
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/wishlists/current-user")
    public ResponseEntity<?> getCurrentUserWishlist() {
        log.debug("REST request to get current user's wishlist");

        Map<String, Object> response = new HashMap<>();

        // Fetch the current user's login
        String login = SecurityUtils.getCurrentUserLogin().orElse(null);

        if (login != null) {
            // Fetch the user from the repository based on the login
            Optional<User> currentUser = userRepository.findOneWithAuthoritiesByLogin(login);

            if (currentUser.isPresent()) {
                Long userId = currentUser.get().getId();

                // Fetch the user's wishlist based on the userId
                Optional<Wishlist> userWishlist = wishlistRepository.findByUserProfileUserId(userId);

                if (userWishlist.isPresent()) {
                    Wishlist wishlist = userWishlist.get();
                    return ResponseEntity.ok().body(wishlist);
                } else {
                    response.put("error", "User's wishlist not found");
                    return ResponseEntity.badRequest().body(response);
                }
            }
        }

        // Handle the case where the user is not authenticated or not found
        response.put("error", "User not authenticated or not found");
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
    }

    @DeleteMapping("/wishlists/remove-from-wishlist")
    public ResponseEntity<Map<String, Object>> removeBookFromWishlist(@RequestParam Long bookId) {
        log.debug("REST request to remove a book from the wishlist: {}", bookId);

        String login = SecurityUtils.getCurrentUserLogin().orElse(null);
        Map<String, Object> responseBody = new HashMap<>();

        if (login == null) {
            responseBody.put("error", "User not authenticated or not found");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(responseBody);
        }

        // Fetch the user's wishlist based on the login
        Optional<Wishlist> userWishlist = userRepository
            .findOneWithAuthoritiesByLogin(login)
            .flatMap(user -> wishlistRepository.findByUserProfileUserId(user.getId()));

        if (userWishlist.isEmpty()) {
            responseBody.put("error", "Wishlist not found");
            return ResponseEntity.badRequest().body(responseBody);
        }

        Wishlist wishlist = userWishlist.get();

        // Fetch the book from the database based on the bookId
        Optional<Book> optionalBook = bookRepository.findById(bookId);
        if (optionalBook.isEmpty()) {
            responseBody.put("error", "Book not found");
            return ResponseEntity.badRequest().body(responseBody);
        }

        Book bookToRemove = optionalBook.get();

        // Attempt to remove the book from the wishlist using the removeBook method
        Wishlist updatedWishlist = wishlist.removeBook(bookToRemove);

        // Save the updated wishlist in the repository
        wishlistRepository.save(updatedWishlist);

        responseBody.put("message", "Book removed from the wishlist successfully");
        responseBody.put("wishlist", updatedWishlist); // Include the updated wishlist
        return ResponseEntity.ok().body(responseBody);
    }
}
