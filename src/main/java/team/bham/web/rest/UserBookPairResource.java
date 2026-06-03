package team.bham.web.rest;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.*;
import java.util.stream.Collectors;
import javax.validation.Valid;
import javax.validation.constraints.NotNull;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import team.bham.domain.Book;
import team.bham.domain.User;
import team.bham.domain.UserBookPair;
import team.bham.domain.UserProfile;
import team.bham.domain.enumeration.PairStatus;
import team.bham.repository.*;
import team.bham.security.SecurityUtils;
import team.bham.web.rest.errors.BadRequestAlertException;
import tech.jhipster.web.util.HeaderUtil;
import tech.jhipster.web.util.ResponseUtil;

/**
 * REST controller for managing {@link team.bham.domain.UserBookPair}.
 */
@RestController
@RequestMapping("/api")
@Transactional
public class UserBookPairResource {

    private final Logger log = LoggerFactory.getLogger(UserBookPairResource.class);

    private static final String ENTITY_NAME = "userBookPair";

    @Value("${jhipster.clientApp.name}")
    private String applicationName;

    private final UserBookPairRepository userBookPairRepository;
    private final UserProfileRepository userProfileRepository;
    private final UserRepository userRepository;
    private final BookRepository bookRepository;
    private final SwapRepository swapRepository;

    public UserBookPairResource(
        UserBookPairRepository userBookPairRepository,
        UserProfileRepository userProfileRepository,
        UserRepository userRepository,
        BookRepository bookRepository,
        SwapRepository swapRepository
    ) {
        this.userBookPairRepository = userBookPairRepository;
        this.userProfileRepository = userProfileRepository;
        this.userRepository = userRepository;
        this.bookRepository = bookRepository;
        this.swapRepository = swapRepository;
    }

    /**
     * {@code POST  /user-book-pairs} : Create a new userBookPair.
     *
     * @param userBookPair the userBookPair to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new userBookPair, or with status {@code 400 (Bad Request)} if the userBookPair has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("/user-book-pairs")
    public ResponseEntity<UserBookPair> createUserBookPair(@Valid @RequestBody UserBookPair userBookPair) throws URISyntaxException {
        log.debug("REST request to save UserBookPair : {}", userBookPair);
        if (userBookPair.getId() != null) {
            throw new BadRequestAlertException("A new userBookPair cannot already have an ID", ENTITY_NAME, "idexists");
        }
        UserBookPair result = userBookPairRepository.save(userBookPair);
        return ResponseEntity
            .created(new URI("/api/user-book-pairs/" + result.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, false, ENTITY_NAME, result.getId().toString()))
            .body(result);
    }

    /**
     * {@code PUT  /user-book-pairs/:id} : Updates an existing userBookPair.
     *
     * @param id the id of the userBookPair to save.
     * @param userBookPair the userBookPair to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated userBookPair,
     * or with status {@code 400 (Bad Request)} if the userBookPair is not valid,
     * or with status {@code 500 (Internal Server Error)} if the userBookPair couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/user-book-pairs/{id}")
    public ResponseEntity<UserBookPair> updateUserBookPair(
        @PathVariable(value = "id", required = false) final Long id,
        @Valid @RequestBody UserBookPair userBookPair
    ) throws URISyntaxException {
        log.debug("REST request to update UserBookPair : {}, {}", id, userBookPair);
        if (userBookPair.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, userBookPair.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!userBookPairRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        UserBookPair result = userBookPairRepository.save(userBookPair);
        return ResponseEntity
            .ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, userBookPair.getId().toString()))
            .body(result);
    }

    /**
     * {@code PATCH  /user-book-pairs/:id} : Partial updates given fields of an existing userBookPair, field will ignore if it is null
     *
     * @param id the id of the userBookPair to save.
     * @param userBookPair the userBookPair to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated userBookPair,
     * or with status {@code 400 (Bad Request)} if the userBookPair is not valid,
     * or with status {@code 404 (Not Found)} if the userBookPair is not found,
     * or with status {@code 500 (Internal Server Error)} if the userBookPair couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/user-book-pairs/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<UserBookPair> partialUpdateUserBookPair(
        @PathVariable(value = "id", required = false) final Long id,
        @NotNull @RequestBody UserBookPair userBookPair
    ) throws URISyntaxException {
        log.debug("REST request to partial update UserBookPair partially : {}, {}", id, userBookPair);
        if (userBookPair.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, userBookPair.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!userBookPairRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<UserBookPair> result = userBookPairRepository
            .findById(userBookPair.getId())
            .map(existingUserBookPair -> {
                if (userBookPair.getStatus() != null) {
                    existingUserBookPair.setStatus(userBookPair.getStatus());
                }
                if (userBookPair.getBookCondition() != null) {
                    existingUserBookPair.setBookCondition(userBookPair.getBookCondition());
                }

                return existingUserBookPair;
            })
            .map(userBookPairRepository::save);

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, userBookPair.getId().toString())
        );
    }

    /**
     * {@code GET  /user-book-pairs} : get all the userBookPairs.
     *
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of userBookPairs in body.
     */
    @GetMapping("/user-book-pairs")
    public List<UserBookPair> getAllUserBookPairs() {
        log.debug("REST request to get all UserBookPairs");
        return userBookPairRepository.findAll();
    }

    /**
     * {@code GET  /user-book-pairs/:id} : get the "id" userBookPair.
     *
     * @param id the id of the userBookPair to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the userBookPair, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/user-book-pairs/{id}")
    public ResponseEntity<UserBookPair> getUserBookPair(@PathVariable Long id) {
        log.debug("REST request to get UserBookPair : {}", id);
        Optional<UserBookPair> userBookPair = userBookPairRepository.findById(id);
        return ResponseUtil.wrapOrNotFound(userBookPair);
    }

    /**
     * {@code DELETE  /user-book-pairs/:id} : delete the "id" userBookPair.
     *
     * @param id the id of the userBookPair to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */

    // so that this function can be called but a http request does not need to be carried out
    private ResponseEntity<Void> deleteUserBookPairFunction(Long id) {
        // REMOVE REFERENCES IN SWAP HERE BEFORE DELETE
        this.swapRepository.setToRejectedBasedOnPairs(id, id);
        this.swapRepository.removePairFromPair1(id);
        this.swapRepository.removePairFromPair2(id);

        log.debug("REST request to delete UserBookPair : {}", id);
        userBookPairRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/user-book-pairs/{id}")
    public ResponseEntity<Void> deleteUserBookPair(@PathVariable Long id) {
        return deleteUserBookPairFunction(id);
    }

    @PostMapping("/user-book-pairs/addPair/{bookID}")
    public ResponseEntity<Map<String, String>> addUserBookPair(@PathVariable Long bookID) {
        Map<String, String> response = new HashMap<>();

        String login = SecurityUtils.getCurrentUserLogin().orElse(null);
        Optional<User> currentUser = login != null ? this.userRepository.findOneWithAuthoritiesByLogin(login) : Optional.empty();
        if (currentUser.isPresent()) {
            long currentUserID = currentUser.get().getId();
            Optional<UserProfile> currentSignedInProfile = this.userProfileRepository.findByUserId(currentUserID);
            if (currentSignedInProfile.isPresent()) {
                long profileID = currentSignedInProfile.get().getId();

                if (!this.userBookPairRepository.findPairFromIDs(bookID, profileID).isPresent()) {
                    log.debug("Recieved request to create new pair with bookID: " + bookID + " and userProfileID: " + profileID);

                    UserBookPair newUserBookPair = new UserBookPair()
                        .status(PairStatus.HAVE)
                        .bookCondition("NOT IMPLEMENTED")
                        .userProfile(currentSignedInProfile.get())
                        .book(this.bookRepository.findByID(bookID).get());
                    this.userBookPairRepository.save(newUserBookPair);
                    //this.userBookPairRepository.addHAVEUserBookPair(bookID, profileID);

                    response.put("message", "Pair created successfully");
                    return ResponseEntity.ok().body(response);
                } else {
                    response.put("error", "Pair already exists");
                }
            } else {
                response.put("error", "Couldn't find user");
            }
        } else {
            response.put("error", "Couldn't find ID of signed in user");
        }
        return ResponseEntity.ok().body(response);
    }

    @GetMapping("/user-book-pairs/corresponding/{bookID}/{userID}")
    public ResponseEntity<UserBookPair> getCorrespondingPair(@PathVariable Long bookID, @PathVariable Long userID) {
        Optional<UserBookPair> result = this.userBookPairRepository.findPairFromIDs(bookID, userID);
        if (result.isPresent()) {
            log.debug("Found pair " + result.get().getId() + " with book: " + bookID + " and user: " + userID);
            return new ResponseEntity<UserBookPair>(result.get(), HttpStatus.OK);
        } else {
            log.debug("Unable to find pair");
            return new ResponseEntity<>(null, HttpStatus.OK);
        }
    }

    @GetMapping("/user-book-pairs/books")
    public List<Book> getBooksOfUser() {
        String login = SecurityUtils.getCurrentUserLogin().orElse(null);
        Optional<User> currentUser = login != null ? this.userRepository.findOneWithAuthoritiesByLogin(login) : Optional.empty();
        if (currentUser.isPresent()) {
            long currentUserID = currentUser.get().getId();
            Optional<UserProfile> currentSignedInProfile = this.userProfileRepository.findByUserId(currentUserID);
            if (currentSignedInProfile.isPresent()) {
                long profileID = currentSignedInProfile.get().getId();

                ArrayList<Book> result =
                    this.userBookPairRepository.findBooksOffered(profileID)
                        .stream()
                        .sorted(Comparator.comparing(Book::getId))
                        .collect(Collectors.toCollection(ArrayList::new));
                return result;
            }
        }
        return new ArrayList<Book>();
    }

    @GetMapping("/user-book-pairs/signed-in")
    public List<UserBookPair> getPairsOfSignedInUser() {
        String login = SecurityUtils.getCurrentUserLogin().orElse(null);
        Optional<User> currentUser = login != null ? this.userRepository.findOneWithAuthoritiesByLogin(login) : Optional.empty();
        if (currentUser.isPresent()) {
            long currentUserID = currentUser.get().getId();
            Optional<UserProfile> currentSignedInProfile = this.userProfileRepository.findByUserId(currentUserID);
            if (currentSignedInProfile.isPresent()) {
                long profileID = currentSignedInProfile.get().getId();

                ArrayList<UserBookPair> result =
                    this.userBookPairRepository.findRelatedToUser(profileID)
                        .stream()
                        .sorted(Comparator.comparing(UserBookPair::getId))
                        .collect(Collectors.toCollection(ArrayList::new));
                return result;
            }
        }
        return new ArrayList<UserBookPair>();
    }

    @GetMapping("/user-book-pairs/valid-pair/{pair1Id}/{pair2Id}")
    public ResponseEntity<Boolean> checkValidPair(@PathVariable Long pair1Id, @PathVariable Long pair2Id) {
        log.debug("\n\n\nPair1: " + pair1Id + "     Pair2: " + pair2Id);
        return new ResponseEntity<>(this.swapRepository.getSwapFormedOfPairs(pair1Id, pair2Id).isEmpty(), HttpStatus.OK);
    }

    @DeleteMapping("/user-book-pairs/byBook/{bookId}")
    public ResponseEntity<Void> deletePairByBookId(@PathVariable Long bookId) {
        log.debug("Attempting to delete pair of signed in user with bookID: " + bookId);
        String login = SecurityUtils.getCurrentUserLogin().orElse(null);
        Optional<User> currentUser = login != null ? this.userRepository.findOneWithAuthoritiesByLogin(login) : Optional.empty();
        if (currentUser.isPresent()) {
            long currentUserID = currentUser.get().getId();
            Optional<UserProfile> currentSignedInProfile = this.userProfileRepository.findByUserId(currentUserID);
            if (currentSignedInProfile.isPresent()) {
                long profileID = currentSignedInProfile.get().getId();
                Optional<UserBookPair> ubp = this.userBookPairRepository.findPairFromIDs(bookId, profileID);
                if (ubp.isPresent()) {
                    log.debug("Running delete function with ubp ID: " + ubp.get().getId());
                    return deleteUserBookPairFunction(ubp.get().getId());
                }
            }
        }
        return ResponseEntity
            .noContent()
            .headers(HeaderUtil.createEntityDeletionAlert(applicationName, false, ENTITY_NAME, bookId.toString()))
            .build();
    }

    @DeleteMapping("user-book-pairs/byUser/{userId}")
    public ResponseEntity<Void> deleteByUserId(@PathVariable Long userId) {
        log.debug("Attemping to delete pairs of user with id: " + userId);
        ArrayList<UserBookPair> allPairs =
            this.userBookPairRepository.findRelatedToUser(userId)
                .stream()
                .sorted(Comparator.comparing(UserBookPair::getId))
                .collect(Collectors.toCollection(ArrayList::new));

        for (UserBookPair ubp : allPairs) {
            log.debug("Calling delete function on pair with id: " + ubp.getId());
            deleteUserBookPairFunction(ubp.getId());
        }

        return ResponseEntity
            .noContent()
            .headers(HeaderUtil.createEntityDeletionAlert(applicationName, false, ENTITY_NAME, userId.toString()))
            .build();
    }
}
