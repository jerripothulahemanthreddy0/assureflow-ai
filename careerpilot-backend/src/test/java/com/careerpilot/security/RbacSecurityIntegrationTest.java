package com.careerpilot.security;

import com.careerpilot.module.application.dto.JobDto;
import com.careerpilot.module.application.service.JobService;
import com.careerpilot.module.user.dto.UserDto;
import com.careerpilot.module.user.entity.Role;
import com.careerpilot.module.user.service.AdminRecruiterService;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class RbacSecurityIntegrationTest {

    private static final String JOBS_URL = "/api/v1/jobs";
    private static final String ME_URL = "/api/v1/users/me";
    private static final String HEALTH_URL = "/actuator/health";
    private static final String RECRUITERS_URL = "/api/v1/admin/recruiters";

    private static final String VALID_JOB_BODY = """
            {"companyName":"Acme Corp","title":"Software Engineer"}
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private JobService jobService;

    @MockBean
    private AdminRecruiterService adminRecruiterService;

    @Test
    @DisplayName("Unauthenticated request to a protected endpoint returns 401")
    void unauthenticatedCannotAccessProtectedEndpoint() throws Exception {
        mockMvc.perform(get(ME_URL))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("ROLE_USER cannot create a job listing and receives 403")
    @WithMockUser(roles = "USER")
    void userCannotCreateJob() throws Exception {
        mockMvc.perform(post(JOBS_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_JOB_BODY))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("ROLE_ADMIN can create a job listing and receives 201")
    @WithMockUser(roles = "ADMIN")
    void adminCanCreateJob() throws Exception {
        JobDto created = JobDto.builder()
                .id(UUID.randomUUID())
                .companyName("Acme Corp")
                .title("Software Engineer")
                .build();
        when(jobService.createJob(any(JobDto.class))).thenReturn(created);

        mockMvc.perform(post(JOBS_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_JOB_BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").value(created.getId().toString()))
                .andExpect(jsonPath("$.data.companyName").value("Acme Corp"));
    }

    @Test
    @DisplayName("Actuator health endpoint remains publicly accessible")
    void healthEndpointIsPublic() throws Exception {
        mockMvc.perform(get(HEALTH_URL))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }

    @Test
    @DisplayName("Unauthenticated request to recruiter management returns 401")
    void unauthenticatedCannotManageRecruiters() throws Exception {
        mockMvc.perform(post(RECRUITERS_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"r@example.com\",\"fullName\":\"R\",\"password\":\"secret123\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("ROLE_USER cannot manage recruiters and receives 403")
    @WithMockUser(roles = "USER")
    void userCannotManageRecruiters() throws Exception {
        mockMvc.perform(post(RECRUITERS_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"r@example.com\",\"fullName\":\"R\",\"password\":\"secret123\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("ROLE_ADMIN can provision a recruiter and receives 201")
    @WithMockUser(roles = "ADMIN")
    void adminCanManageRecruiters() throws Exception {
        UserDto created = UserDto.builder()
                .id(UUID.randomUUID())
                .email("r@example.com")
                .fullName("R")
                .role(Role.ROLE_RECRUITER)
                .build();
        when(adminRecruiterService.createOrPromote(any())).thenReturn(created);

        mockMvc.perform(post(RECRUITERS_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"r@example.com\",\"fullName\":\"Recruiter One\",\"password\":\"secret123\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.role").value("ROLE_RECRUITER"))
                .andExpect(jsonPath("$.data.email").value("r@example.com"));
    }
}