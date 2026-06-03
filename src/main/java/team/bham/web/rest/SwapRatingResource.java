package team.bham.web.rest;

import java.net.URI;
import java.net.URISyntaxException;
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
import team.bham.domain.UserProfile;
import team.bham.domain.enumeration.SwapStatus;
import team.bham.repository.SwapRatingRepository;
import team.bham.repository.SwapRepository;
import team.bham.repository.UserProfileRepository;
import team.bham.service.UserProfileService;
import team.bham.service.UserService;
import team.bham.web.rest.errors.BadRequestAlertException;
import tech.jhipster.web.util.HeaderUtil;
import tech.jhipster.web.util.ResponseUtil;

/**
 * REST controller for managing {@link team.bham.domain.SwapRating}.
 */
@RestController
@RequestMapping("/api")
@Transactional
public class SwapRatingResource {

    private final Logger log = LoggerFactory.getLogger(SwapRatingResource.class);

    private static final String ENTITY_NAME = "swapRating";

    @Value("${jhipster.clientApp.name}")
    private String applicationName;

    private final SwapRatingRepository swapRatingRepository;

    private final SwapRepository swapRepository;

    private final UserProfileRepository userProfileRepository;

    private final UserService userService;

    private final UserProfileService userProfileService;

    public SwapRatingResource(
        SwapRatingRepository swapRatingRepository,
        SwapRepository swapRepository,
        UserProfileRepository userProfileRepository,
        UserService userService,
        UserProfileService userProfileService
    ) {
        this.swapRatingRepository = swapRatingRepository;
        this.swapRepository = swapRepository;
        this.userProfileRepository = userProfileRepository;
        this.userService = userService;
        this.userProfileService = userProfileService;
    }

    /**
     * {@code POST  /swap-ratings} : Create a new swapRating.
     *
     * @param swapRating the swapRating to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with
     *         body the new swapRating, or with status {@code 400 (Bad Request)} if
     *         the swapRating has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("/swap-ratings")
    public ResponseEntity<SwapRating> createSwapRating(@Valid @RequestBody SwapRating swapRating) throws URISyntaxException {
        log.debug("REST request to save SwapRating : {}", swapRating);
        if (swapRating.getId() != null) {
            throw new BadRequestAlertException("A new swapRating cannot already have an ID", ENTITY_NAME, "idexists");
        }
        SwapRating result = swapRatingRepository.save(swapRating);
        userProfileService.updateUserRatings(swapRating.getUserProfile().getId());
        return ResponseEntity
            .created(new URI("/api/swap-ratings/" + result.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, false, ENTITY_NAME, result.getId().toString()))
            .body(result);
    }

    /**
     * {@code PUT  /swap-ratings/:id} : Updates an existing swapRating.
     *
     * @param id         the id of the swapRating to save.
     * @param swapRating the swapRating to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body
     *         the updated swapRating,
     *         or with status {@code 400 (Bad Request)} if the swapRating is not
     *         valid,
     *         or with status {@code 500 (Internal Server Error)} if the swapRating
     *         couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/swap-ratings/{id}")
    public ResponseEntity<SwapRating> updateSwapRating(
        @PathVariable(value = "id", required = false) final Long id,
        @Valid @RequestBody SwapRating swapRating
    ) throws URISyntaxException {
        log.debug("REST request to update SwapRating : {}, {}", id, swapRating);
        if (swapRating.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, swapRating.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!swapRatingRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        SwapRating result = swapRatingRepository.save(swapRating);
        userProfileService.updateUserRatings(swapRating.getUserProfile().getId());
        return ResponseEntity
            .ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, swapRating.getId().toString()))
            .body(result);
    }

    /**
     * {@code PATCH  /swap-ratings/:id} : Partial updates given fields of an
     * existing swapRating, field will ignore if it is null
     *
     * @param id         the id of the swapRating to save.
     * @param swapRating the swapRating to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body
     *         the updated swapRating,
     *         or with status {@code 400 (Bad Request)} if the swapRating is not
     *         valid,
     *         or with status {@code 404 (Not Found)} if the swapRating is not
     *         found,
     *         or with status {@code 500 (Internal Server Error)} if the swapRating
     *         couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/swap-ratings/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<SwapRating> partialUpdateSwapRating(
        @PathVariable(value = "id", required = false) final Long id,
        @NotNull @RequestBody SwapRating swapRating
    ) throws URISyntaxException {
        log.debug("REST request to partial update SwapRating partially : {}, {}", id, swapRating);
        if (swapRating.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, swapRating.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!swapRatingRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<SwapRating> result = swapRatingRepository
            .findById(swapRating.getId())
            .map(existingSwapRating -> {
                if (swapRating.getUserRating() != null) {
                    existingSwapRating.setUserRating(swapRating.getUserRating());
                }
                if (swapRating.getBookRating() != null) {
                    existingSwapRating.setBookRating(swapRating.getBookRating());
                }

                return existingSwapRating;
            })
            .map(swapRatingRepository::save);
        userProfileService.updateUserRatings(swapRating.getUserProfile().getId());

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, swapRating.getId().toString())
        );
    }

    /**
     * {@code GET  /swap-ratings} : get all the swapRatings.
     *
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list
     *         of swapRatings in body.
     */
    @GetMapping("/swap-ratings")
    public List<SwapRating> getAllSwapRatings() {
        log.debug("REST request to get all SwapRatings");

        Optional<User> currentUser = userService.getUserWithAuthorities();
        // String login = SecurityUtils.getCurrentUserLogin().orElse(null);

        log.warn("Current user : {}", currentUser);

        return swapRatingRepository.findAll();
    }

    /**
     * {@code GET  /swap-ratings/:id} : get the "id" swapRating.
     *
     * @param id the id of the swapRating to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body
     *         the swapRating, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/swap-ratings/{id}")
    public ResponseEntity<SwapRating> getSwapRating(@PathVariable Long id) {
        log.debug("REST request to get SwapRating : {}", id);
        Optional<SwapRating> swapRating = swapRatingRepository.findById(id);
        return ResponseUtil.wrapOrNotFound(swapRating);
    }

    /**
     * {@code DELETE  /swap-ratings/:id} : delete the "id" swapRating.
     *
     * @param id the id of the swapRating to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/swap-ratings/{id}")
    public ResponseEntity<Void> deleteSwapRating(@PathVariable Long id) {
        log.debug("REST request to delete SwapRating : {}", id);
        swapRatingRepository.deleteById(id);
        userProfileService.updateUserRatings(id);
        return ResponseEntity
            .noContent()
            .headers(HeaderUtil.createEntityDeletionAlert(applicationName, false, ENTITY_NAME, id.toString()))
            .build();
    }

    @GetMapping("/swap-ratings/relevant")
    public ResponseEntity<List<Swap>> getRelevantSwapRatings() {
        Optional<User> currentUser = userService.getUserWithAuthorities();

        log.debug("REST request for all relevant swaps for user : {}", currentUser);

        if (currentUser.isPresent()) {
            Long id = currentUser.get().getId();

            Optional<UserProfile> currentUserProfile = userProfileRepository.findByUserId(id);

            if (currentUserProfile.isPresent()) {
                log.debug("REST request to get relevant SwapRatings for {}", id);

                return ResponseEntity.ok().body(swapRepository.findAllRelevantSwaps(currentUserProfile.get().getId()));
            }
        }

        throw new BadRequestAlertException("User must be logged in to view their SwapRatings", ENTITY_NAME, "nouserfound");
    }

    /**
     * {@code PUT  /swap-ratings/:id} : Updates an existing swapRating, requiring
     * the user to be
     * logged in, and a member of the affected swap
     *
     * @param id         the id of the swapRating to save.
     * @param swapRating the swapRating to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body
     *         the updated swapRating,
     *         or with status {@code 400 (Bad Request)} if the swapRating is not
     *         valid,
     *         or with status {@code 500 (Internal Server Error)} if the swapRating
     *         couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PutMapping("/swap-ratings/authenticated/{id}")
    public ResponseEntity<SwapRating> updateSwapRatingAuthenticated(
        @PathVariable(value = "id", required = true) final Long id,
        @Valid @RequestBody SwapRating swapRating
    ) throws URISyntaxException {
        log.debug("REST request to update authenticated SwapRating : {}, {}", id, swapRating);

        Optional<User> currentUser = userService.getUserWithAuthorities();

        if (currentUser.isPresent()) {
            if (swapRating.getId() == null) {
                throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
            }
            if (!Objects.equals(id, swapRating.getId())) {
                throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
            }

            if (!swapRatingRepository.existsById(id)) {
                throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
            }

            if (swapRating.getSwap() == null || !swapRepository.existsById(swapRating.getSwap().getId())) {
                throw new BadRequestAlertException("Swap not found", ENTITY_NAME, "idnotfound");
            }

            Swap changedSwap = swapRepository.getReferenceById(swapRating.getSwap().getId());

            if (Objects.equals(changedSwap.getUser1rating().getUserProfile().getUser(), currentUser.get())) {
                if (!Objects.equals(changedSwap.getUser2rating().getId(), id)) {
                    throw new BadRequestAlertException("Incorrect ID for affected swap", ENTITY_NAME, "wrongid");
                } else if (changedSwap.getUser1rating().isComplete()) {
                    swapRepository.save(changedSwap.status(SwapStatus.COMPLETED));
                }
                userProfileService.updateUserRatings(changedSwap.getPair2().getUserProfile().getId());
            } else if (Objects.equals(changedSwap.getUser2rating().getUserProfile().getUser(), currentUser.get())) {
                if (!Objects.equals(changedSwap.getUser1rating().getId(), id)) {
                    throw new BadRequestAlertException("Incorrect ID for affected swap", ENTITY_NAME, "wrongid");
                } else if (changedSwap.getUser2rating().isComplete()) {
                    swapRepository.save(changedSwap.status(SwapStatus.COMPLETED));
                }
                userProfileService.updateUserRatings(changedSwap.getPair1().getUserProfile().getId());
            } else {
                throw new BadRequestAlertException("Incorrect ID for affected swap", ENTITY_NAME, "wrongid");
            }

            SwapRating result = swapRatingRepository.save(swapRating);
            return ResponseEntity
                .ok()
                .headers(HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, swapRating.getId().toString()))
                .body(result);
        }

        throw new BadRequestAlertException("User must be logged in to make a swap rating", ENTITY_NAME, "nouserfound");
    }
}
