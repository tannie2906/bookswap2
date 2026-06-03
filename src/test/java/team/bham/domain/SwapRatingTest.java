package team.bham.domain;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import team.bham.web.rest.TestUtil;

class SwapRatingTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(SwapRating.class);
        SwapRating swapRating1 = new SwapRating();
        swapRating1.setId(1L);
        SwapRating swapRating2 = new SwapRating();
        swapRating2.setId(swapRating1.getId());
        assertThat(swapRating1).isEqualTo(swapRating2);
        swapRating2.setId(2L);
        assertThat(swapRating1).isNotEqualTo(swapRating2);
        swapRating1.setId(null);
        assertThat(swapRating1).isNotEqualTo(swapRating2);
    }
}
