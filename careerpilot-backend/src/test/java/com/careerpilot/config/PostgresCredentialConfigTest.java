package com.careerpilot.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.core.env.PropertiesPropertySource;
import org.yaml.snakeyaml.Yaml;

import java.io.InputStream;
import java.util.Map;
import java.util.Properties;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class PostgresCredentialConfigTest {

    @SuppressWarnings("unchecked")
    private static Map<String, Object> loadYaml(String resource) throws Exception {
        try (InputStream in = PostgresCredentialConfigTest.class.getClassLoader().getResourceAsStream(resource)) {
            assertThat(in).as("resource %s present", resource).isNotNull();
            return new Yaml().load(in);
        }
    }

    @SuppressWarnings("unchecked")
    private static Map<String, Object> datasource(Map<String, Object> root) {
        return (Map<String, Object>) ((Map<String, Object>) root.get("spring")).get("datasource");
    }

    private static MockEnvironment environmentWith(Map<String, Object> ds) {
        MockEnvironment environment = new MockEnvironment();
        Properties props = new Properties();
        props.setProperty("spring.datasource.url", (String) ds.get("url"));
        props.setProperty("spring.datasource.username", (String) ds.get("username"));
        props.setProperty("spring.datasource.password", (String) ds.get("password"));
        environment.getPropertySources().addFirst(new PropertiesPropertySource("cfg", props));
        return environment;
    }

    @Test
    @DisplayName("PostgreSQL username has no fallback and fails fast when DB_USERNAME is missing")
    void missingUsernameFailsFast() throws Exception {
        Map<String, Object> ds = datasource(loadYaml("application-postgres.yml"));
        MockEnvironment env = environmentWith(ds);

        assertThatThrownBy(() -> env.resolveRequiredPlaceholders((String) ds.get("username")))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("DB_USERNAME");
    }

    @Test
    @DisplayName("PostgreSQL password has no fallback and fails fast when DB_PASSWORD is missing")
    void missingPasswordFailsFast() throws Exception {
        Map<String, Object> ds = datasource(loadYaml("application-postgres.yml"));
        MockEnvironment env = environmentWith(ds);

        assertThatThrownBy(() -> env.resolveRequiredPlaceholders((String) ds.get("password")))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("DB_PASSWORD");
    }

    @Test
    @DisplayName("PostgreSQL URL has no fallback and fails fast when DB_URL is missing")
    void missingUrlFailsFast() throws Exception {
        Map<String, Object> ds = datasource(loadYaml("application-postgres.yml"));
        MockEnvironment env = environmentWith(ds);

        assertThatThrownBy(() -> env.resolveRequiredPlaceholders((String) ds.get("url")))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("DB_URL");
    }

    @Test
    @DisplayName("Default H2 development configuration remains intact")
    void defaultH2ConfigurationIntact() throws Exception {
        Map<String, Object> ds = datasource(loadYaml("application.yml"));

        assertThat((String) ds.get("url")).contains("jdbc:h2");
        assertThat((String) ds.get("username")).contains("sa");
    }
}