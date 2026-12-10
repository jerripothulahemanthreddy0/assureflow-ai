package com.careerpilot.security;

import com.careerpilot.module.hrinterview.dto.HrInterviewDto;
import com.careerpilot.module.hrinterview.service.HrInterviewService;
import com.careerpilot.module.user.entity.Role;
import com.careerpilot.module.user.entity.User;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class HrInterviewSecurityIntegrationTest {

    private static final String RECRUITER_URL = "/api/v1/recruiter/hr-interviews";

    private static final String VALID_BODY = """
            {"candidateEmail":"cand@example.com","jobRole":"Java Developer","interviewType":"TECHNICAL","difficulty":"INTERMEDIATE"}
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private HrInterviewService hrInterviewService;

    @Test
    @DisplayName("Unauthenticated request to recruiter endpoint returns 401")
    void unauthenticatedReturns401() throws Exception {
        mockMvc.perform(post(RECRUITER_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("ROLE_USER cannot access recruiter endpoints and receives 403")
    @WithMockUser(roles = "USER")
    void userForbidden() throws Exception {
        mockMvc.perform(post(RECRUITER_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("ROLE_RECRUITER can schedule an interview and receives 201")
    void recruiterCanSchedule() throws Exception {
        HrInterviewDto created = HrInterviewDto.builder()
                .id(UUID.randomUUID())
                .jobRole("Java Developer")
                .status("INVITED")
                .build();
        when(hrInterviewService.scheduleInterview(any(), any())).thenReturn(created);

        User recruiter = User.builder()
                .id(UUID.randomUUID())
                .email("recruiter@example.com")
                .fullName("Recruiter")
                .role(Role.ROLE_RECRUITER)
                .build();

        mockMvc.perform(post(RECRUITER_URL)
                        .with(user(UserPrincipal.create(recruiter)))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("INVITED"));
    }
}