package team.bham.domain;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import team.bham.web.rest.TestUtil;

class UserBookPairTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(UserBookPair.class);
        UserBookPair userBookPair1 = new UserBookPair();
        userBookPair1.setId(1L);
        UserBookPair userBookPair2 = new UserBookPair();
        userBookPair2.setId(userBookPair1.getId());
        assertThat(userBookPair1).isEqualTo(userBookPair2);
        userBookPair2.setId(2L);
        assertThat(userBookPair1).isNotEqualTo(userBookPair2);
        userBookPair1.setId(null);
        assertThat(userBookPair1).isNotEqualTo(userBookPair2);
    }
}
