package team.bham.domain;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import team.bham.web.rest.TestUtil;

class MatchesTest {

    @Test
    void equalsVerifier() throws Exception {
        TestUtil.equalsVerifier(Matches.class);
        Matches matches1 = new Matches();
        matches1.setId(1L);
        Matches matches2 = new Matches();
        matches2.setId(matches1.getId());
        assertThat(matches1).isEqualTo(matches2);
        matches2.setId(2L);
        assertThat(matches1).isNotEqualTo(matches2);
        matches1.setId(null);
        assertThat(matches1).isNotEqualTo(matches2);
    }
}
