package com.careerpilot.security;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ActuatorSecurityIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("Health endpoint is publicly accessible and reports UP")
    void healthIsPublicAndUp() throws Exception {
        mockMvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    @DisplayName("Health response reveals no database, JDBC, secret or component details")
    void healthRevealsNoSensitiveDetails() throws Exception {
        mockMvc.perform(get("/actuator/health"))
                .andExpect(status().isOk())
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("components"))))
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("jdbc"))))
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("password"))))
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("secret"))))
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("database"))));
    }

    @Test
    @DisplayName("env endpoint is not exposed (404)")
    @WithMockUser(roles = "ADMIN")
    void envNotExposed() throws Exception {
        mockMvc.perform(get("/actuator/env")).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("beans endpoint is not exposed (404)")
    @WithMockUser(roles = "ADMIN")
    void beansNotExposed() throws Exception {
        mockMvc.perform(get("/actuator/beans")).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("configprops endpoint is not exposed (404)")
    @WithMockUser(roles = "ADMIN")
    void configpropsNotExposed() throws Exception {
        mockMvc.perform(get("/actuator/configprops")).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("mappings endpoint is not exposed (404)")
    @WithMockUser(roles = "ADMIN")
    void mappingsNotExposed() throws Exception {
        mockMvc.perform(get("/actuator/mappings")).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("heapdump endpoint is not exposed (404)")
    @WithMockUser(roles = "ADMIN")
    void heapdumpNotExposed() throws Exception {
        mockMvc.perform(get("/actuator/heapdump")).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("threaddump endpoint is not exposed (404)")
    @WithMockUser(roles = "ADMIN")
    void threaddumpNotExposed() throws Exception {
        mockMvc.perform(get("/actuator/threaddump")).andExpect(status().isNotFound());
    }
}