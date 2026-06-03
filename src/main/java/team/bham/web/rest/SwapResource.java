package team.bham.web.rest;

import java.net.URI;
import java.net.URISyntaxException;
import java.time.Instant;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import javax.validation.Valid;
import javax.validation.constraints.NotNull;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import team.bham.domain.Swap;
import team.bham.domain.SwapRating;
import team.bham.domain.User;
import team.bham.domain.UserBookPair;
import team.bham.domain.UserProfile;
import team.bham.domain.enumeration.SwapStatus;
import team.bham.repository.SwapRatingRepository;
import team.bham.repository.SwapRepository;
import team.bham.repository.UserProfileRepository;
import team.bham.repository.UserRepository;
import team.bham.security.SecurityUtils;
import team.bham.web.rest.errors.BadRequestAlertException;
import tech.jhipster.web.util.HeaderUtil;
import tech.jhipster.web.util.ResponseUtil;

/**
 * REST controller for managing {@link team.bham.domain.Swap}.
 */
@RestController
@RequestMapping("/api")
@Transactional
public class SwapResource {

    private final Logger log = LoggerFactory.getLogger(SwapResource.class);

    private static final String ENTITY_NAME = "swap";

    @Value("${jhipster.clientApp.name}")
    private String applicationName;

    private final SwapRepository swapRepository;

    private final SwapRatingRepository swapRatingRepository;

    private final UserProfileRepository userProfileRepository;

    private final UserRepository userRepository;

    public SwapResource(
        SwapRepository swapRepository,
        SwapRatingRepository swapRatingRepository,
        UserProfileRepository userProfileRepository,
        UserRepository userRepository
    ) {
        this.swapRepository = swapRepository;
        this.userRepository = userRepository;
        this.userProfileRepository = userProfileRepository;
        this.swapRatingRepository = swapRatingRepository;
    }

    /**
     * {@code POST  /swaps} : Create a new swap.
     *
     * @param swap the swap to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new swap, or with status {@code 400 (Bad Request)} if the swap has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("/swaps")
    public ResponseEntity<Swap> createSwap(@Valid @RequestBody Swap swap) throws URISyntaxException {
        log.debug("REST request to save Swap : {}", swap);
        if (swap.getId() != null) {
            throw new BadRequestAlertException("A new swap cannot already have an ID", ENTITY_NAME, "idexists");
        }
        Swap result = swapRepository.save(swap);
        return ResponseEntity
            .created(new URI("/api/swaps/" + result.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, false, ENTITY_NAME, result.getId().toString()))
            .body(result);
    }

    /**
     * {@code PUT  /swaps/:id} : Updates an existing swap.
     *
     * @param id the id of the swap to save.
     * @param swap the swap to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated swap,
     * or with status {@code 400 (Bad Request)} if the swap is not valid,
     * or with status {@code 500 (Internal Server Error)} if the swap couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/swaps/{id}")
    public ResponseEntity<Swap> updateSwap(@PathVariable(value = "id", required = false) final Long id, @Valid @RequestBody Swap swap)
        throws URISyntaxException {
        log.debug("REST request to update Swap : {}, {}", id, swap);
        if (swap.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, swap.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!swapRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Swap result = swapRepository.save(swap);
        return ResponseEntity
            .ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, swap.getId().toString()))
            .body(result);
    }

    /**
     * {@code PATCH  /swaps/:id} : Partial updates given fields of an existing swap, field will ignore if it is null
     *
     * @param id the id of the swap to save.
     * @param swap the swap to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated swap,
     * or with status {@code 400 (Bad Request)} if the swap is not valid,
     * or with status {@code 404 (Not Found)} if the swap is not found,
     * or with status {@code 500 (Internal Server Error)} if the swap couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/swaps/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<Swap> partialUpdateSwap(
        @PathVariable(value = "id", required = false) final Long id,
        @NotNull @RequestBody Swap swap
    ) throws URISyntaxException {
        log.debug("REST request to partial update Swap partially : {}, {}", id, swap);
        if (swap.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, swap.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!swapRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<Swap> result = swapRepository
            .findById(swap.getId())
            .map(existingSwap -> {
                if (swap.getDateMade() != null) {
                    existingSwap.setDateMade(swap.getDateMade());
                }
                if (swap.getStatus() != null) {
                    existingSwap.setStatus(swap.getStatus());
                }

                return existingSwap;
            })
            .map(swapRepository::save);

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, swap.getId().toString())
        );
    }

    /**
     * {@code GET  /swaps} : get all the swaps.
     *
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of swaps in body.
     */
    @GetMapping("/swaps")
    public List<Swap> getAllSwaps() {
        log.debug("REST request to get all Swaps");
        return swapRepository.findAll();
    }

    /**
     * {@code GET  /swaps/:id} : get the "id" swap.
     *
     * @param id the id of the swap to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the swap, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/swaps/{id}")
    public ResponseEntity<Swap> getSwap(@PathVariable Long id) {
        log.debug("REST request to get Swap : {}", id);
        Optional<Swap> swap = swapRepository.findById(id);
        return ResponseUtil.wrapOrNotFound(swap);
    }

    /**
     * {@code DELETE  /swaps/:id} : delete the "id" swap.
     *
     * @param id the id of the swap to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/swaps/{id}")
    public ResponseEntity<Void> deleteSwap(@PathVariable Long id) {
        log.debug("REST request to delete Swap : {}", id);
        swapRepository.deleteById(id);
        return ResponseEntity
            .noContent()
            .headers(HeaderUtil.createEntityDeletionAlert(applicationName, false, ENTITY_NAME, id.toString()))
            .build();
    }

    /**
     * {@code POST  /swaps} : Create a new swap for a given user.
     *
     * @param userBookPair[] the userBookPair you're offering, and wish to swap for.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with
     *         body the new swap, or with status {@code 400 (Bad Request)} if the
     *         swap has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("/swaps/direct")
    public ResponseEntity<Swap> createSwapWithUser(@NotNull @RequestBody UserBookPair[] users) throws URISyntaxException {
        log.debug("Entered function with users length: " + users.length);
        if (users.length != 2) {
            throw new BadRequestAlertException("A swap can be between only exactly 2 users", ENTITY_NAME, "wronguserslen");
        }

        log.debug("REST request to create swap for user book pair : {}", users[1]);

        // First check the UserBookPair attempting to be offered a swap is valid
        // if (!userRepository.findByUserProfileId(users[1].getId()).isPresent()) {
        //    throw new BadRequestAlertException("A new swap must be with a valid user", ENTITY_NAME, "nouserfound");
        //}

        String login = SecurityUtils.getCurrentUserLogin().orElse(null);

        if (login != null) {
            Optional<User> currentUser = userRepository.findOneWithAuthoritiesByLogin(login);

            if (currentUser.isPresent()) {
                Long userId = currentUser.get().getId();

                Optional<UserProfile> currentUserProfile = userProfileRepository.findByUserId(userId);

                if (currentUserProfile.isPresent()) {
                    if (!currentUserProfile.get().equals(users[0].getUserProfile())) {
                        throw new BadRequestAlertException("A swap's first user must match your login", ENTITY_NAME, "wronguserid");
                    }

                    Swap swap = new Swap().status(SwapStatus.PENDING).pair1(users[0]).pair2(users[1]).dateMade(Instant.now());

                    SwapRating swapRating1 = new SwapRating().userProfile(users[0].getUserProfile()).swap(swap);
                    SwapRating swapRating2 = new SwapRating().userProfile(users[1].getUserProfile()).swap(swap);
                    swap = swap.user1rating(swapRating1).user2rating(swapRating2);

                    swapRatingRepository.save(swapRating1);
                    swapRatingRepository.save(swapRating2);
                    Swap result = swapRepository.save(swap);
                    return ResponseEntity
                        .created(new URI("/api/swaps/" + result.getId()))
                        .headers(HeaderUtil.createEntityCreationAlert(applicationName, false, ENTITY_NAME, result.getId().toString()))
                        .body(result);
                }
            }
        }

        throw new BadRequestAlertException("A new swap must be from a valid user", ENTITY_NAME, "nouserfound");
    }
}
