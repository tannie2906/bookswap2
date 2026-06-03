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
import team.bham.domain.Swaplist;
import team.bham.domain.User;
import team.bham.repository.BookRepository;
import team.bham.repository.SwaplistRepository;
import team.bham.repository.UserRepository;
import team.bham.security.SecurityUtils;
import team.bham.web.rest.errors.BadRequestAlertException;
import tech.jhipster.web.util.HeaderUtil;
import tech.jhipster.web.util.ResponseUtil;

/**
 * REST controller for managing {@link team.bham.domain.Swaplist}.
 */
@RestController
@RequestMapping("/api")
@Transactional
public class SwaplistResource {

    private final Logger log = LoggerFactory.getLogger(SwaplistResource.class);

    private static final String ENTITY_NAME = "swaplist";

    @Value("${jhipster.clientApp.name}")
    private String applicationName;

    private final SwaplistRepository swaplistRepository;

    private final UserRepository userRepository;

    private final BookRepository bookRepository;

    public SwaplistResource(SwaplistRepository wishlistRepository, UserRepository userRepository, BookRepository bookRepository) {
        this.swaplistRepository = wishlistRepository;
        this.userRepository = userRepository;
        this.bookRepository = bookRepository;
    }

    /**
     * {@code POST  /swaplists} : Create a new swaplist.
     *
     * @param swaplist the swaplist to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new swaplist, or with status {@code 400 (Bad Request)} if the swaplist has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("/swaplists")
    public ResponseEntity<Swaplist> createSwaplist(@RequestBody Swaplist swaplist) throws URISyntaxException {
        log.debug("REST request to save Swaplist : {}", swaplist);
        if (swaplist.getId() != null) {
            throw new BadRequestAlertException("A new swaplist cannot already have an ID", ENTITY_NAME, "idexists");
        }
        Swaplist result = swaplistRepository.save(swaplist);
        return ResponseEntity
            .created(new URI("/api/swaplists/" + result.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, false, ENTITY_NAME, result.getId().toString()))
            .body(result);
    }

    /**
     * {@code PUT  /swaplists/:id} : Updates an existing swaplist.
     *
     * @param id the id of the swaplist to save.
     * @param swaplist the swaplist to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated swaplist,
     * or with status {@code 400 (Bad Request)} if the swaplist is not valid,
     * or with status {@code 500 (Internal Server Error)} if the swaplist couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/swaplists/{id}")
    public ResponseEntity<Swaplist> updateSwaplist(
        @PathVariable(value = "id", required = false) final Long id,
        @RequestBody Swaplist swaplist
    ) throws URISyntaxException {
        log.debug("REST request to update Swaplist : {}, {}", id, swaplist);
        if (swaplist.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, swaplist.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!swaplistRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Swaplist result = swaplistRepository.save(swaplist);
        return ResponseEntity
            .ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, swaplist.getId().toString()))
            .body(result);
    }

    /**
     * {@code PATCH  /swaplists/:id} : Partial updates given fields of an existing swaplist, field will ignore if it is null
     *
     * @param id the id of the swaplist to save.
     * @param swaplist the swaplist to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated swaplist,
     * or with status {@code 400 (Bad Request)} if the swaplist is not valid,
     * or with status {@code 404 (Not Found)} if the swaplist is not found,
     * or with status {@code 500 (Internal Server Error)} if the swaplist couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/swaplists/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<Swaplist> partialUpdateSwaplist(
        @PathVariable(value = "id", required = false) final Long id,
        @RequestBody Swaplist swaplist
    ) throws URISyntaxException {
        log.debug("REST request to partial update Swaplist partially : {}, {}", id, swaplist);
        if (swaplist.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, swaplist.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!swaplistRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<Swaplist> result = swaplistRepository
            .findById(swaplist.getId())
            .map(existingSwaplist -> {
                if (swaplist.getTimeAdded() != null) {
                    existingSwaplist.setTimeAdded(swaplist.getTimeAdded());
                }

                return existingSwaplist;
            })
            .map(swaplistRepository::save);

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, swaplist.getId().toString())
        );
    }

    /**
     * {@code GET  /swaplists} : get all the swaplists.
     *
     * @param eagerload flag to eager load entities from relationships (This is applicable for many-to-many).
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of swaplists in body.
     */
    @GetMapping("/swaplists")
    public List<Swaplist> getAllSwaplists(@RequestParam(required = false, defaultValue = "false") boolean eagerload) {
        log.debug("REST request to get all Swaplists");
        if (eagerload) {
            return swaplistRepository.findAllWithEagerRelationships();
        } else {
            return swaplistRepository.findAll();
        }
    }

    /**
     * {@code GET  /swaplists/:id} : get the "id" swaplist.
     *
     * @param id the id of the swaplist to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the swaplist, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/swaplists/{id}")
    public ResponseEntity<Swaplist> getSwaplist(@PathVariable Long id) {
        log.debug("REST request to get Swaplist : {}", id);
        Optional<Swaplist> swaplist = swaplistRepository.findOneWithEagerRelationships(id);
        return ResponseUtil.wrapOrNotFound(swaplist);
    }

    /**
     * {@code DELETE  /swaplists/:id} : delete the "id" swaplist.
     *
     * @param id the id of the swaplist to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/swaplists/{id}")
    public ResponseEntity<Void> deleteSwaplist(@PathVariable Long id) {
        log.debug("REST request to delete Swaplist : {}", id);
        swaplistRepository.deleteById(id);
        return ResponseEntity
            .noContent()
            .headers(HeaderUtil.createEntityDeletionAlert(applicationName, false, ENTITY_NAME, id.toString()))
            .build();
    }

    @PostMapping("/swaplists/add-to-swaplist")
    public ResponseEntity<Map<String, String>> addToSwaplist(@RequestParam Long bookId) {
        log.debug("REST request to add a book to the swaplist: {}", bookId);

        Map<String, String> response = new HashMap<>();

        // Fetch the current user's login
        String login = SecurityUtils.getCurrentUserLogin().orElse(null);

        // Fetch the user from the repository based on the login
        Optional<User> currentUser = login != null ? userRepository.findOneWithAuthoritiesByLogin(login) : Optional.empty();

        if (currentUser.isPresent()) {
            Long userId = currentUser.get().getId();

            // Fetch the user's wishlist based on the userId
            Optional<Swaplist> userSwaplist = swaplistRepository.findByUserProfileUserId(userId);

            if (userSwaplist.isPresent()) {
                Swaplist swaplist = userSwaplist.get();

                // Check if the book is already in the wishlist
                if (swaplist.getBooks().stream().noneMatch(book -> book.getId().equals(bookId))) {
                    // Fetch the book from the database
                    Optional<Book> optionalBook = bookRepository.findById(bookId);

                    if (optionalBook.isPresent()) {
                        Book bookToAdd = optionalBook.get();
                        swaplist.addBook(bookToAdd);
                        swaplistRepository.save(swaplist);

                        response.put("message", "Book added to the swaplist successfully");
                        return ResponseEntity.ok().body(response);
                    } else {
                        response.put("error", "Book not found");
                        return ResponseEntity.badRequest().body(response);
                    }
                } else {
                    response.put("error", "Book is already in the swaplist");
                    return ResponseEntity.badRequest().body(response);
                }
            } else {
                response.put("error", "User's swaplist not found");
                return ResponseEntity.badRequest().body(response);
            }
        } else {
            // Handle the case where the user is not authenticated
            response.put("error", "User not authenticated");
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/swaplists/current-user")
    public ResponseEntity<?> getCurrentUserSwaplist() {
        log.debug("REST request to get current user's swaplist");

        Map<String, Object> response = new HashMap<>();

        // Fetch the current user's login
        String login = SecurityUtils.getCurrentUserLogin().orElse(null);

        if (login != null) {
            // Fetch the user from the repository based on the login
            Optional<User> currentUser = userRepository.findOneWithAuthoritiesByLogin(login);

            if (currentUser.isPresent()) {
                Long userId = currentUser.get().getId();

                // Fetch the user's swaplist based on the userId
                Optional<Swaplist> userSwaplist = swaplistRepository.findByUserProfileUserId(userId);

                if (userSwaplist.isPresent()) {
                    Swaplist swaplist = userSwaplist.get();
                    return ResponseEntity.ok().body(swaplist);
                } else {
                    response.put("error", "User's swaplist not found");
                    return ResponseEntity.badRequest().body(response);
                }
            }
        }

        // Handle the case where the user is not authenticated or not found
        response.put("error", "User not authenticated or not found");
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
    }

    @DeleteMapping("/swaplists/remove-from-swaplist")
    public ResponseEntity<Map<String, Object>> removeBookFromSwaplist(@RequestParam Long bookId) {
        log.debug("REST request to remove a book from the swaplist: {}", bookId);

        String login = SecurityUtils.getCurrentUserLogin().orElse(null);
        Map<String, Object> responseBody = new HashMap<>();

        if (login == null) {
            responseBody.put("error", "User not authenticated or not found");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(responseBody);
        }

        // Fetch the user's wishlist based on the login
        Optional<Swaplist> userSwaplist = userRepository
            .findOneWithAuthoritiesByLogin(login)
            .flatMap(user -> swaplistRepository.findByUserProfileUserId(user.getId()));

        if (userSwaplist.isEmpty()) {
            responseBody.put("error", "Swaplist not found");
            return ResponseEntity.badRequest().body(responseBody);
        }

        Swaplist swaplist = userSwaplist.get();

        // Fetch the book from the database based on the bookId
        Optional<Book> optionalBook = bookRepository.findById(bookId);
        if (optionalBook.isEmpty()) {
            responseBody.put("error", "Book not found");
            return ResponseEntity.badRequest().body(responseBody);
        }

        Book bookToRemove = optionalBook.get();

        // Attempt to remove the book from the swaplist using the removeBook method
        Swaplist updatedSwaplist = swaplist.removeBook(bookToRemove);

        // Save the updated swaplist in the repository
        swaplistRepository.save(updatedSwaplist);

        responseBody.put("message", "Book removed from the swaplist successfully");
        responseBody.put("swaplist", updatedSwaplist); // Include the updated swaplist
        return ResponseEntity.ok().body(responseBody);
    }
}
