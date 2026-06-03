package team.bham.web.rest;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.*;
//import java.util.List;
//import java.util.Objects;
//import java.util.Optional;
import java.util.stream.Collectors;
import java.util.stream.StreamSupport;
import javax.persistence.EntityNotFoundException;
import javax.validation.Valid;
import javax.validation.constraints.NotNull;
import org.mapstruct.control.MappingControl;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import team.bham.domain.Book;
import team.bham.domain.User;
import team.bham.domain.UserProfile;
import team.bham.repository.BookRepository;
import team.bham.repository.UserBookPairRepository;
import team.bham.repository.UserProfileRepository;
import team.bham.repository.UserRepository;
import team.bham.security.SecurityUtils;
import team.bham.service.UserProfileService;
import team.bham.web.rest.errors.BadRequestAlertException;
import tech.jhipster.web.util.HeaderUtil;
import tech.jhipster.web.util.ResponseUtil;

/**
 * REST controller for managing {@link team.bham.domain.UserProfile}.
 */
@RestController
@RequestMapping("/api")
@Transactional
public class UserProfileResource {

    private final Logger log = LoggerFactory.getLogger(UserProfileResource.class);

    private static final String ENTITY_NAME = "userProfile";

    @Value("${jhipster.clientApp.name}")
    private String applicationName;

    private final UserProfileRepository userProfileRepository;

    private final UserProfileService userProfileService;

    private final UserRepository userRepository;

    private final UserBookPairRepository userBookPairRepository;

    public UserProfileResource(
        UserProfileRepository userProfileRepository,
        UserProfileService userProfileService,
        UserRepository userRepository,
        UserBookPairRepository userBookPairRepository
    ) {
        this.userProfileRepository = userProfileRepository;
        this.userProfileService = userProfileService;
        this.userRepository = userRepository;
        this.userBookPairRepository = userBookPairRepository;
    }

    /**
     * {@code POST  /user-profiles} : Create a new userProfile.
     *
     * @param userProfile the userProfile to create.
     * @return the {@link ResponseEntity} with status {@code 201 (Created)} and with body the new userProfile, or with status {@code 400 (Bad Request)} if the userProfile has already an ID.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PostMapping("/user-profiles")
    public ResponseEntity<UserProfile> createUserProfile(@Valid @RequestBody UserProfile userProfile) throws URISyntaxException {
        log.debug("REST request to save UserProfile : {}", userProfile);
        if (userProfile.getId() != null) {
            throw new BadRequestAlertException("A new userProfile cannot already have an ID", ENTITY_NAME, "idexists");
        }
        UserProfile result = userProfileRepository.save(userProfile);
        return ResponseEntity
            .created(new URI("/api/user-profiles/" + result.getId()))
            .headers(HeaderUtil.createEntityCreationAlert(applicationName, false, ENTITY_NAME, result.getId().toString()))
            .body(result);
    }

    /**
     * {@code PUT  /user-profiles/:id} : Updates an existing userProfile.
     *
     * @param id the id of the userProfile to save.
     * @param userProfile the userProfile to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated userProfile,
     * or with status {@code 400 (Bad Request)} if the userProfile is not valid,
     * or with status {@code 500 (Internal Server Error)} if the userProfile couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    //    @PutMapping("/user-profiles/{id}")
    //    public ResponseEntity<UserProfile> updateUserProfile(
    //        @PathVariable(value = "id", required = false) final Long id,
    //        @Valid @RequestBody UserProfile userProfile
    //    ) throws URISyntaxException {
    //        log.debug("REST request to update UserProfile : {}, {}", id, userProfile);
    //        if (userProfile.getId() == null) {
    //            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
    //        }
    //        if (!Objects.equals(id, userProfile.getId())) {
    //            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
    //        }
    //
    //        if (!userProfileRepository.existsById(id)) {
    //            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
    //        }
    //
    //        UserProfile result = userProfileRepository.save(userProfile);
    //        return ResponseEntity
    //            .ok()
    //            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, userProfile.getId().toString()))
    //            .body(result);
    //    }
    @PutMapping("/user-profiles/{id}")
    public ResponseEntity<UserProfile> updateUserProfile(
        @PathVariable(value = "id", required = false) final Long id,
        @Valid @RequestBody UserProfile userProfile
    ) throws URISyntaxException {
        log.debug("REST request to update UserProfile : {}, {}", id, userProfile);
        if (userProfile.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, userProfile.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!userProfileRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        // Retrieve the existing UserProfile from the database
        UserProfile existingProfile = userProfileRepository
            .findById(id)
            .orElseThrow(() -> new EntityNotFoundException("UserProfile not found with id: " + id));

        // Update only the necessary fields of the existing UserProfile with the values from the request body
        existingProfile.setUserName(userProfile.getUserName());
        existingProfile.setEmailAddress(userProfile.getEmailAddress());
        existingProfile.setLocation(userProfile.getLocation());
        existingProfile.setTelephoneNumber(userProfile.getTelephoneNumber());
        existingProfile.setAverageUserRating(userProfile.getAverageUserRating());
        existingProfile.setAverageBookRating(userProfile.getAverageBookRating());
        existingProfile.setProfilePicture(userProfile.getProfilePicture());
        existingProfile.setProfilePictureContentType(userProfile.getProfilePictureContentType());

        // Save the updated UserProfile
        UserProfile result = userProfileRepository.save(existingProfile);

        // Return response with updated UserProfile
        return ResponseEntity
            .ok()
            .headers(HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, userProfile.getId().toString()))
            .body(result);
    }

    /**
     * {@code PATCH  /user-profiles/:id} : Partial updates given fields of an existing userProfile, field will ignore if it is null
     *
     * @param id the id of the userProfile to save.
     * @param userProfile the userProfile to update.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the updated userProfile,
     * or with status {@code 400 (Bad Request)} if the userProfile is not valid,
     * or with status {@code 404 (Not Found)} if the userProfile is not found,
     * or with status {@code 500 (Internal Server Error)} if the userProfile couldn't be updated.
     * @throws URISyntaxException if the Location URI syntax is incorrect.
     */
    @PatchMapping(value = "/user-profiles/{id}", consumes = { "application/json", "application/merge-patch+json" })
    public ResponseEntity<UserProfile> partialUpdateUserProfile(
        @PathVariable(value = "id", required = false) final Long id,
        @NotNull @RequestBody UserProfile userProfile
    ) throws URISyntaxException {
        log.debug("REST request to partial update UserProfile partially : {}, {}", id, userProfile);
        if (userProfile.getId() == null) {
            throw new BadRequestAlertException("Invalid id", ENTITY_NAME, "idnull");
        }
        if (!Objects.equals(id, userProfile.getId())) {
            throw new BadRequestAlertException("Invalid ID", ENTITY_NAME, "idinvalid");
        }

        if (!userProfileRepository.existsById(id)) {
            throw new BadRequestAlertException("Entity not found", ENTITY_NAME, "idnotfound");
        }

        Optional<UserProfile> result = userProfileRepository
            .findById(userProfile.getId())
            .map(existingUserProfile -> {
                if (userProfile.getUserName() != null) {
                    existingUserProfile.setUserName(userProfile.getUserName());
                }
                if (userProfile.getEmailAddress() != null) {
                    existingUserProfile.setEmailAddress(userProfile.getEmailAddress());
                }
                if (userProfile.getLocation() != null) {
                    existingUserProfile.setLocation(userProfile.getLocation());
                }
                if (userProfile.getTelephoneNumber() != null) {
                    existingUserProfile.setTelephoneNumber(userProfile.getTelephoneNumber());
                }
                if (userProfile.getAverageUserRating() != null) {
                    existingUserProfile.setAverageUserRating(userProfile.getAverageUserRating());
                }
                if (userProfile.getAverageBookRating() != null) {
                    existingUserProfile.setAverageBookRating(userProfile.getAverageBookRating());
                }
                if (userProfile.getProfilePicture() != null) {
                    existingUserProfile.setProfilePicture(userProfile.getProfilePicture());
                }
                if (userProfile.getProfilePictureContentType() != null) {
                    existingUserProfile.setProfilePictureContentType(userProfile.getProfilePictureContentType());
                }

                return existingUserProfile;
            })
            .map(userProfileRepository::save);

        return ResponseUtil.wrapOrNotFound(
            result,
            HeaderUtil.createEntityUpdateAlert(applicationName, false, ENTITY_NAME, userProfile.getId().toString())
        );
    }

    /**
     * {@code GET  /user-profiles} : get all the userProfiles.
     *
     * @param filter the filter of the request.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and the list of userProfiles in body.
     */
    @GetMapping("/user-profiles")
    public List<UserProfile> getAllUserProfiles(@RequestParam(required = false) String filter) {
        if ("wishlist-is-null".equals(filter)) {
            log.debug("REST request to get all UserProfiles where wishlist is null");
            return StreamSupport
                .stream(userProfileRepository.findAll().spliterator(), false)
                .filter(userProfile -> userProfile.getWishlist() == null)
                .collect(Collectors.toList());
        }

        if ("swaplist-is-null".equals(filter)) {
            log.debug("REST request to get all UserProfiles where swaplist is null");
            return StreamSupport
                .stream(userProfileRepository.findAll().spliterator(), false)
                .filter(userProfile -> userProfile.getSwaplist() == null)
                .collect(Collectors.toList());
        }

        if ("matches-is-null".equals(filter)) {
            log.debug("REST request to get all UserProfiles where matches is null");
            return StreamSupport
                .stream(userProfileRepository.findAll().spliterator(), false)
                .filter(userProfile -> userProfile.getMatches() == null)
                .collect(Collectors.toList());
        }
        log.debug("REST request to get all UserProfiles");
        return userProfileRepository.findAll();
    }

    /**
     * {@code GET  /user-profiles/:id} : get the "id" userProfile.
     *
     * @param id the id of the userProfile to retrieve.
     * @return the {@link ResponseEntity} with status {@code 200 (OK)} and with body the userProfile, or with status {@code 404 (Not Found)}.
     */
    @GetMapping("/user-profiles/{id}")
    public ResponseEntity<UserProfile> getUserProfile(@PathVariable Long id) {
        log.debug("REST request to get UserProfile : {}", id);
        Optional<UserProfile> userProfile = userProfileRepository.findById(id);
        return ResponseUtil.wrapOrNotFound(userProfile);
    }

    /**
     * {@code DELETE  /user-profiles/:id} : delete the "id" userProfile.
     *
     * @param id the id of the userProfile to delete.
     * @return the {@link ResponseEntity} with status {@code 204 (NO_CONTENT)}.
     */
    @DeleteMapping("/user-profiles/{id}")
    public ResponseEntity<Void> deleteUserProfile(@PathVariable Long id) {
        log.debug("REST request to delete UserProfile : {}", id);
        userProfileService.deleteUserProfileAndRelatedEntities(id);
        return ResponseEntity
            .noContent()
            .headers(HeaderUtil.createEntityDeletionAlert(applicationName, false, ENTITY_NAME, id.toString()))
            .build();
    }

    @GetMapping("/user-profiles/current-user")
    public ResponseEntity<?> getCurrentUserProfile() {
        Map<String, Object> response = new HashMap<>();

        // Fetch the current user's login
        String login = SecurityUtils.getCurrentUserLogin().orElse(null);

        if (login != null) {
            // Fetch the user from the repository based on the login
            Optional<User> currentUser = userRepository.findOneWithAuthoritiesByLogin(login);

            if (currentUser.isPresent()) {
                UserProfile userProfile = currentUser.get().getUserProfile();
                if (userProfile != null) {
                    return ResponseEntity.ok().body(userProfile);
                } else {
                    response.put("error", "User's userProfile not found");
                    return ResponseEntity.badRequest().body(response);
                }
            } else {
                response.put("error", "User not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
        } else {
            response.put("error", "User not authenticated");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
    }

    @GetMapping("/user-profiles/offers/{bookID}")
    public List<UserProfile> getBookOffers(@PathVariable long bookID) {
        String login = SecurityUtils.getCurrentUserLogin().orElse(null);
        Optional<User> currentUser = login != null ? this.userRepository.findOneWithAuthoritiesByLogin(login) : Optional.empty();
        if (currentUser.isPresent()) {
            long currentUserID = currentUser.get().getId();
            Optional<UserProfile> currentSignedInProfile = this.userProfileRepository.findByUserId(currentUserID);
            if (currentSignedInProfile.isPresent()) {
                long profileID = currentSignedInProfile.get().getId();
                log.debug("Recieved request to find offers for book: " + bookID + " from user with profile: " + profileID);

                ArrayList<UserProfile> result =
                    this.userBookPairRepository.findUsersOffering(bookID, profileID)
                        .stream()
                        .sorted(Comparator.comparing(UserProfile::getUserName))
                        .collect(Collectors.toCollection(ArrayList::new));
                return result;
            }
        }
        return new ArrayList<UserProfile>();
    }
}
