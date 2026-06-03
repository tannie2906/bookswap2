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
import team.bham.domain.SwapRating;
import team.bham.repository.SwapRatingRepository;

/**
 * Integration tests for the {@link SwapRatingResource} REST controller.
 */
@IntegrationTest
@AutoConfigureMockMvc
@WithMockUser
class SwapRatingResourceIT {

    private static final Float DEFAULT_USER_RATING = 0F;
    private static final Float UPDATED_USER_RATING = 1F;

    private static final Float DEFAULT_BOOK_RATING = 0F;
    private static final Float UPDATED_BOOK_RATING = 1F;

    private static final String ENTITY_API_URL = "/api/swap-ratings";
    private static final String ENTITY_API_URL_ID = ENTITY_API_URL + "/{id}";

    private static Random random = new Random();
    private static AtomicLong count = new AtomicLong(random.nextInt() + (2 * Integer.MAX_VALUE));

    @Autowired
    private SwapRatingRepository swapRatingRepository;

    @Autowired
    private EntityManager em;

    @Autowired
    private MockMvc restSwapRatingMockMvc;

    private SwapRating swapRating;

    /**
     * Create an entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static SwapRating createEntity(EntityManager em) {
        SwapRating swapRating = new SwapRating().userRating(DEFAULT_USER_RATING).bookRating(DEFAULT_BOOK_RATING);
        return swapRating;
    }

    /**
     * Create an updated entity for this test.
     *
     * This is a static method, as tests for other entities might also need it,
     * if they test an entity which requires the current entity.
     */
    public static SwapRating createUpdatedEntity(EntityManager em) {
        SwapRating swapRating = new SwapRating().userRating(UPDATED_USER_RATING).bookRating(UPDATED_BOOK_RATING);
        return swapRating;
    }

    @BeforeEach
    public void initTest() {
        swapRating = createEntity(em);
    }

    @Test
    @Transactional
    void createSwapRating() throws Exception {
        int databaseSizeBeforeCreate = swapRatingRepository.findAll().size();
        // Create the SwapRating
        restSwapRatingMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(swapRating)))
            .andExpect(status().isCreated());

        // Validate the SwapRating in the database
        List<SwapRating> swapRatingList = swapRatingRepository.findAll();
        assertThat(swapRatingList).hasSize(databaseSizeBeforeCreate + 1);
        SwapRating testSwapRating = swapRatingList.get(swapRatingList.size() - 1);
        assertThat(testSwapRating.getUserRating()).isEqualTo(DEFAULT_USER_RATING);
        assertThat(testSwapRating.getBookRating()).isEqualTo(DEFAULT_BOOK_RATING);
    }

    @Test
    @Transactional
    void createSwapRatingWithExistingId() throws Exception {
        // Create the SwapRating with an existing ID
        swapRating.setId(1L);

        int databaseSizeBeforeCreate = swapRatingRepository.findAll().size();

        // An entity with an existing ID cannot be created, so this API call must fail
        restSwapRatingMockMvc
            .perform(post(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(swapRating)))
            .andExpect(status().isBadRequest());

        // Validate the SwapRating in the database
        List<SwapRating> swapRatingList = swapRatingRepository.findAll();
        assertThat(swapRatingList).hasSize(databaseSizeBeforeCreate);
    }

    @Test
    @Transactional
    void getAllSwapRatings() throws Exception {
        // Initialize the database
        swapRatingRepository.saveAndFlush(swapRating);

        // Get all the swapRatingList
        restSwapRatingMockMvc
            .perform(get(ENTITY_API_URL + "?sort=id,desc"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.[*].id").value(hasItem(swapRating.getId().intValue())))
            .andExpect(jsonPath("$.[*].userRating").value(hasItem(DEFAULT_USER_RATING.doubleValue())))
            .andExpect(jsonPath("$.[*].bookRating").value(hasItem(DEFAULT_BOOK_RATING.doubleValue())));
    }

    @Test
    @Transactional
    void getSwapRating() throws Exception {
        // Initialize the database
        swapRatingRepository.saveAndFlush(swapRating);

        // Get the swapRating
        restSwapRatingMockMvc
            .perform(get(ENTITY_API_URL_ID, swapRating.getId()))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON_VALUE))
            .andExpect(jsonPath("$.id").value(swapRating.getId().intValue()))
            .andExpect(jsonPath("$.userRating").value(DEFAULT_USER_RATING.doubleValue()))
            .andExpect(jsonPath("$.bookRating").value(DEFAULT_BOOK_RATING.doubleValue()));
    }

    @Test
    @Transactional
    void getNonExistingSwapRating() throws Exception {
        // Get the swapRating
        restSwapRatingMockMvc.perform(get(ENTITY_API_URL_ID, Long.MAX_VALUE)).andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void putExistingSwapRating() throws Exception {
        // Initialize the database
        swapRatingRepository.saveAndFlush(swapRating);

        int databaseSizeBeforeUpdate = swapRatingRepository.findAll().size();

        // Update the swapRating
        SwapRating updatedSwapRating = swapRatingRepository.findById(swapRating.getId()).get();
        // Disconnect from session so that the updates on updatedSwapRating are not directly saved in db
        em.detach(updatedSwapRating);
        updatedSwapRating.userRating(UPDATED_USER_RATING).bookRating(UPDATED_BOOK_RATING);

        restSwapRatingMockMvc
            .perform(
                put(ENTITY_API_URL_ID, updatedSwapRating.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(TestUtil.convertObjectToJsonBytes(updatedSwapRating))
            )
            .andExpect(status().isOk());

        // Validate the SwapRating in the database
        List<SwapRating> swapRatingList = swapRatingRepository.findAll();
        assertThat(swapRatingList).hasSize(databaseSizeBeforeUpdate);
        SwapRating testSwapRating = swapRatingList.get(swapRatingList.size() - 1);
        assertThat(testSwapRating.getUserRating()).isEqualTo(UPDATED_USER_RATING);
        assertThat(testSwapRating.getBookRating()).isEqualTo(UPDATED_BOOK_RATING);
    }

    @Test
    @Transactional
    void putNonExistingSwapRating() throws Exception {
        int databaseSizeBeforeUpdate = swapRatingRepository.findAll().size();
        swapRating.setId(count.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restSwapRatingMockMvc
            .perform(
                put(ENTITY_API_URL_ID, swapRating.getId())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(TestUtil.convertObjectToJsonBytes(swapRating))
            )
            .andExpect(status().isBadRequest());

        // Validate the SwapRating in the database
        List<SwapRating> swapRatingList = swapRatingRepository.findAll();
        assertThat(swapRatingList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithIdMismatchSwapRating() throws Exception {
        int databaseSizeBeforeUpdate = swapRatingRepository.findAll().size();
        swapRating.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSwapRatingMockMvc
            .perform(
                put(ENTITY_API_URL_ID, count.incrementAndGet())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(TestUtil.convertObjectToJsonBytes(swapRating))
            )
            .andExpect(status().isBadRequest());

        // Validate the SwapRating in the database
        List<SwapRating> swapRatingList = swapRatingRepository.findAll();
        assertThat(swapRatingList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void putWithMissingIdPathParamSwapRating() throws Exception {
        int databaseSizeBeforeUpdate = swapRatingRepository.findAll().size();
        swapRating.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSwapRatingMockMvc
            .perform(put(ENTITY_API_URL).contentType(MediaType.APPLICATION_JSON).content(TestUtil.convertObjectToJsonBytes(swapRating)))
            .andExpect(status().isMethodNotAllowed());

        // Validate the SwapRating in the database
        List<SwapRating> swapRatingList = swapRatingRepository.findAll();
        assertThat(swapRatingList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void partialUpdateSwapRatingWithPatch() throws Exception {
        // Initialize the database
        swapRatingRepository.saveAndFlush(swapRating);

        int databaseSizeBeforeUpdate = swapRatingRepository.findAll().size();

        // Update the swapRating using partial update
        SwapRating partialUpdatedSwapRating = new SwapRating();
        partialUpdatedSwapRating.setId(swapRating.getId());

        partialUpdatedSwapRating.bookRating(UPDATED_BOOK_RATING);

        restSwapRatingMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedSwapRating.getId())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(partialUpdatedSwapRating))
            )
            .andExpect(status().isOk());

        // Validate the SwapRating in the database
        List<SwapRating> swapRatingList = swapRatingRepository.findAll();
        assertThat(swapRatingList).hasSize(databaseSizeBeforeUpdate);
        SwapRating testSwapRating = swapRatingList.get(swapRatingList.size() - 1);
        assertThat(testSwapRating.getUserRating()).isEqualTo(DEFAULT_USER_RATING);
        assertThat(testSwapRating.getBookRating()).isEqualTo(UPDATED_BOOK_RATING);
    }

    @Test
    @Transactional
    void fullUpdateSwapRatingWithPatch() throws Exception {
        // Initialize the database
        swapRatingRepository.saveAndFlush(swapRating);

        int databaseSizeBeforeUpdate = swapRatingRepository.findAll().size();

        // Update the swapRating using partial update
        SwapRating partialUpdatedSwapRating = new SwapRating();
        partialUpdatedSwapRating.setId(swapRating.getId());

        partialUpdatedSwapRating.userRating(UPDATED_USER_RATING).bookRating(UPDATED_BOOK_RATING);

        restSwapRatingMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, partialUpdatedSwapRating.getId())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(partialUpdatedSwapRating))
            )
            .andExpect(status().isOk());

        // Validate the SwapRating in the database
        List<SwapRating> swapRatingList = swapRatingRepository.findAll();
        assertThat(swapRatingList).hasSize(databaseSizeBeforeUpdate);
        SwapRating testSwapRating = swapRatingList.get(swapRatingList.size() - 1);
        assertThat(testSwapRating.getUserRating()).isEqualTo(UPDATED_USER_RATING);
        assertThat(testSwapRating.getBookRating()).isEqualTo(UPDATED_BOOK_RATING);
    }

    @Test
    @Transactional
    void patchNonExistingSwapRating() throws Exception {
        int databaseSizeBeforeUpdate = swapRatingRepository.findAll().size();
        swapRating.setId(count.incrementAndGet());

        // If the entity doesn't have an ID, it will throw BadRequestAlertException
        restSwapRatingMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, swapRating.getId())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(swapRating))
            )
            .andExpect(status().isBadRequest());

        // Validate the SwapRating in the database
        List<SwapRating> swapRatingList = swapRatingRepository.findAll();
        assertThat(swapRatingList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithIdMismatchSwapRating() throws Exception {
        int databaseSizeBeforeUpdate = swapRatingRepository.findAll().size();
        swapRating.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSwapRatingMockMvc
            .perform(
                patch(ENTITY_API_URL_ID, count.incrementAndGet())
                    .contentType("application/merge-patch+json")
                    .content(TestUtil.convertObjectToJsonBytes(swapRating))
            )
            .andExpect(status().isBadRequest());

        // Validate the SwapRating in the database
        List<SwapRating> swapRatingList = swapRatingRepository.findAll();
        assertThat(swapRatingList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void patchWithMissingIdPathParamSwapRating() throws Exception {
        int databaseSizeBeforeUpdate = swapRatingRepository.findAll().size();
        swapRating.setId(count.incrementAndGet());

        // If url ID doesn't match entity ID, it will throw BadRequestAlertException
        restSwapRatingMockMvc
            .perform(
                patch(ENTITY_API_URL).contentType("application/merge-patch+json").content(TestUtil.convertObjectToJsonBytes(swapRating))
            )
            .andExpect(status().isMethodNotAllowed());

        // Validate the SwapRating in the database
        List<SwapRating> swapRatingList = swapRatingRepository.findAll();
        assertThat(swapRatingList).hasSize(databaseSizeBeforeUpdate);
    }

    @Test
    @Transactional
    void deleteSwapRating() throws Exception {
        // Initialize the database
        swapRatingRepository.saveAndFlush(swapRating);

        int databaseSizeBeforeDelete = swapRatingRepository.findAll().size();

        // Delete the swapRating
        restSwapRatingMockMvc
            .perform(delete(ENTITY_API_URL_ID, swapRating.getId()).accept(MediaType.APPLICATION_JSON))
            .andExpect(status().isNoContent());

        // Validate the database contains one less item
        List<SwapRating> swapRatingList = swapRatingRepository.findAll();
        assertThat(swapRatingList).hasSize(databaseSizeBeforeDelete - 1);
    }
}
