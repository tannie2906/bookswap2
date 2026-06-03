package team.bham.web.rest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.util.List;
import java.util.Random;
import java.util.concurrent.atomic.AtomicLong;
import javax.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import team.bham.IntegrationTest;
import team.bham.domain.UserBookPair;
import team.bham.domain.enumeration.PairStatus;
import team.bham.repository.UserBookPairRepository;

/**
 * Integration tests for the {@link UserBookPairResource} REST controller.
 */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
class UserBookPairResourceIT {

    private static final PairStatus DEFAULT_STATUS = PairStatus.WANT;
    private static final PairStatus UPDATED_STATUS = PairStatus.HAVE;

    private static final String DEFAULT_BOOK_CONDITION = "AAAAAAAAAA";
    private static final String UPDATED_BOOK_CONDITION = "BBBBBBBBBB";

    private static final String ENTITY_API_URL = "/api/user-book-pairs";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong count = new AtomicLong(random.nextInt() + (2 * Integer.MAX_VALUE));

    @Autowired
    private UserBookPairRepository userBookPairRepository;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restUserBookPairMockMvc;

    private UserBookPair userBookPair;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static UserBookPair createEntity(EntityManager em) {
        UserBookPair userBookPair = new UserBookPair().status(DEFAULT_STATUS).bookCondition(DEFAULT_BOOK_CONDITION);
        return userBookPair;
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static UserBookPair createUpdatedEntity(EntityManager em) {
        UserBookPair userBookPair = new UserBookPair().status(UPDATED_STATUS).bookCondition(UPDATED_BOOK_CONDITION);
        return userBookPair;
    }

    @BeforeEach
    public void initTest() {
        userBookPair = createEntity(em);
    }

    @Test
    @Transactional
    void createUserBookPair() throws Exception {
        int databaseSizeBeforeCreate = userBookPairRepository.findAll().size();
        // Create the UserBookPair
        restUserBookPairMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(userBookPair)))
            .andExpect(status().isCreated());

        // Validate the UserBookPair in the database
        List<UserBookPair> userBookPairList = userBookPairRepository.findAll();
        assertThat(userBookPairList).hasSize(databaseSizeBeforeCreate + 1);
        UserBookPair testUserBookPair = userBookPairList.get(userBookPairList.size() - 1);
        assertThat(testUserBookPair.getStatus()).isEqualTo(DEFAULT_STATUS);
        assertThat(testUserBookPair.getBookCondition()).isEqualTo(DEFAULT_BOOK_CONDITION);
    }

    @Test
    @Transactional
    void createUserBookPairWithExistingId() throws Exception {
        // Create the UserBookPair with an existing ID
        userBookPair.setId(1L);

        int databaseSizeBeforeCreate = userBookPairRepository.findAll().size();

        // An entity with an existing ID cannot be created, so this API call must fail
        restUserBookPairMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(userBookPair)))
            .andExpect(status().isBadRequest());

        // Validate the UserBookPair in the database
        List<UserBookPair> userBookPairList = userBookPairRepository.findAll();
        assertThat(userBookPairList).hasSize(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void checkStatusIsRequired() throws Exception {
        int databaseSizeBeforeTest = userBookPairRepository.findAll().size();
        // set the field null
        userBookPair.setStatus(null);

        // Create the UserBookPair, which fails.

        restUserBookPairMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(userBookPair)))
            .andExpect(status().isBadRequest());

        List<UserBookPair> userBookPairList = userBookPairRepository.findAll();
        assertThat(userBookPairList).hasSize(databaseSizeBeforeTest);
    }

    @Test
    @Transactional
    void getAllUserBookPairs() throws Exception {
        // Initialize the database
        userBookPairRepository.saveAndFlush(userBookPair);

        // Get all the userBookPairList
        restUserBookPairMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(userBookPair.getId().intValue())))
            .andExpect(jsonPath("$.[*].status").value(hasItem(DEFAULT_STATUS.toString())))
            .andExpect(jsonPath("$.[*].bookCondition").value(hasItem(DEFAULT_BOOK_CONDITION)));
    }

    @Test
    @Transactional
    void getUserBookPair() throws Exception {
        // Initialize the database
        userBookPairRepository.saveAndFlush(userBookPair);

        // Get the userBookPair
        restUserBookPairMockMvc
            .perform(get(ENTITY_API_URL_ID, userBookPair.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(userBookPair.getId().intValue()))
            .andExpect(jsonPath("$.status").value(DEFAULT_STATUS.toString()))
            .andExpect(jsonPath("$.bookCondition").value(DEFAULT_BOOK_CONDITION));
    }

    @Test
    @Transactional
    void getNonExistingUserBookPair() throws Exception {
        // Get the userBookPair
        restUserBookPairMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingUserBookPair() throws Exception {
        // Initialize the database
        userBookPairRepository.saveAndFlush(userBookPair);

        int databaseSizeBeforeUpdate = userBookPairRepository.findAll().size();

        // Update the userBookPair
        UserBookPair updatedUserBookPair = userBookPairRepository.findById(userBookPair.getId()).get();
        // Disconnect from session so that the updates on updatedUserBookPair are not directly saved in db
        em.detach(updatedUserBookPair);
        updatedUserBookPair.status(UPDATED_STATUS).bookCondition(UPDATED_BOOK_CONDITION);

        restUserBookPairMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedUserBookPair.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(TestUtil.convertObjectToJsonBytes(updatedUserBookPair))
            )
            .andExpect(status().isOk());

        // Validate the UserBookPair in the database
        List<UserBookPair> userBookPairList = userBookPairRepository.findAll();
        assertThat(userBookPairList).hasSize(databaseSizeBeforeUpdate);
        UserBookPair testUserBookPair = userBookPairList.get(userBookPairList.size() - 1);
        assertThat(testUserBookPair.getStatus()).isEqualTo(UPDATED_STATUS);
        assertThat(testUserBookPair.getBookCondition()).isEqualTo(UPDATED_BOOK_CONDITION);
    }

    @Test
    @Transactional
    void putNonExistingUserBookPair() throws Exception {
        int databaseSizeBeforeUpdate = userBookPairRepository.findAll().size();
        userBookPair.setId(count.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restUserBookPairMockMvc
            .perform(
                put(ENTITY_API_URL_ID, userBookPair.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(TestUtil.convertObjectToJsonBytes(userBookPair))
            )
            .andExpect(status().isBadRequest());

        // Validate the UserBookPair in the database
        List<UserBookPair> userBookPairList = userBookPairRepository.findAll();
        assertThat(userBookPairList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchUserBookPair() throws Exception {
        int databaseSizeBeforeUpdate = userBookPairRepository.findAll().size();
        userBookPair.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restUserBookPairMockMvc
            .perform(
                put(ENTITY_API_URL_ID, count.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(TestUtil.convertObjectToJsonBytes(userBookPair))
            )
            .andExpect(status().isBadRequest());

        // Validate the UserBookPair in the database
        List<UserBookPair> userBookPairList = userBookPairRepository.findAll();
        assertThat(userBookPairList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamUserBookPair() throws Exception {
        int databaseSizeBeforeUpdate = userBookPairRepository.findAll().size();
        userBookPair.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restUserBookPairMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(userBookPair)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the UserBookPair in the database
        List<UserBookPair> userBookPairList = userBookPairRepository.findAll();
        assertThat(userBookPairList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateUserBookPairWithPatch() throws Exception {
        // Initialize the database
        userBookPairRepository.saveAndFlush(userBookPair);

        int databaseSizeBeforeUpdate = userBookPairRepository.findAll().size();

        // Update the userBookPair using partial update
        UserBookPair partialUpdatedUserBookPair = new UserBookPair();
        partialUpdatedUserBookPair.setId(userBookPair.getId());

        partialUpdatedUserBookPair.status(UPDATED_STATUS);

        restUserBookPairMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedUserBookPair.getId())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(partialUpdatedUserBookPair))
            )
            .andExpect(status().isOk());

        // Validate the UserBookPair in the database
        List<UserBookPair> userBookPairList = userBookPairRepository.findAll();
        assertThat(userBookPairList).hasSize(databaseSizeBeforeUpdate);
        UserBookPair testUserBookPair = userBookPairList.get(userBookPairList.size() - 1);
        assertThat(testUserBookPair.getStatus()).isEqualTo(UPDATED_STATUS);
        assertThat(testUserBookPair.getBookCondition()).isEqualTo(DEFAULT_BOOK_CONDITION);
    }

    @Test
    @Transactional
    void fullUpdateUserBookPairWithPatch() throws Exception {
        // Initialize the database
        userBookPairRepository.saveAndFlush(userBookPair);

        int databaseSizeBeforeUpdate = userBookPairRepository.findAll().size();

        // Update the userBookPair using partial update
        UserBookPair partialUpdatedUserBookPair = new UserBookPair();
        partialUpdatedUserBookPair.setId(userBookPair.getId());

        partialUpdatedUserBookPair.status(UPDATED_STATUS).bookCondition(UPDATED_BOOK_CONDITION);

        restUserBookPairMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedUserBookPair.getId())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(partialUpdatedUserBookPair))
            )
            .andExpect(status().isOk());

        // Validate the UserBookPair in the database
        List<UserBookPair> userBookPairList = userBookPairRepository.findAll();
        assertThat(userBookPairList).hasSize(databaseSizeBeforeUpdate);
        UserBookPair testUserBookPair = userBookPairList.get(userBookPairList.size() - 1);
        assertThat(testUserBookPair.getStatus()).isEqualTo(UPDATED_STATUS);
        assertThat(testUserBookPair.getBookCondition()).isEqualTo(UPDATED_BOOK_CONDITION);
    }

    @Test
    @Transactional
    void patchNonExistingUserBookPair() throws Exception {
        int databaseSizeBeforeUpdate = userBookPairRepository.findAll().size();
        userBookPair.setId(count.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restUserBookPairMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, userBookPair.getId())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(userBookPair))
            )
            .andExpect(status().isBadRequest());

        // Validate the UserBookPair in the database
        List<UserBookPair> userBookPairList = userBookPairRepository.findAll();
        assertThat(userBookPairList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchUserBookPair() throws Exception {
        int databaseSizeBeforeUpdate = userBookPairRepository.findAll().size();
        userBookPair.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restUserBookPairMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, count.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(userBookPair))
            )
            .andExpect(status().isBadRequest());

        // Validate the UserBookPair in the database
        List<UserBookPair> userBookPairList = userBookPairRepository.findAll();
        assertThat(userBookPairList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamUserBookPair() throws Exception {
        int databaseSizeBeforeUpdate = userBookPairRepository.findAll().size();
        userBookPair.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restUserBookPairMockMvc
            .perform(
                patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(TestUtil.convertObjectToJsonBytes(userBookPair))
            )
            .andExpect(status().isMethodNotAllowed());

        // Validate the UserBookPair in the database
        List<UserBookPair> userBookPairList = userBookPairRepository.findAll();
        assertThat(userBookPairList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteUserBookPair() throws Exception {
        // Initialize the database
        userBookPairRepository.saveAndFlush(userBookPair);

        int databaseSizeBeforeDelete = userBookPairRepository.findAll().size();

        // Delete the userBookPair
        restUserBookPairMockMvc
            .perform(delete(ENTITY_API_URL_ID, userBookPair.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        List<UserBookPair> userBookPairList = userBookPairRepository.findAll();
        assertThat(userBookPairList).hasSize(databaseSizeBeforeDelete - 1);
    }
}
