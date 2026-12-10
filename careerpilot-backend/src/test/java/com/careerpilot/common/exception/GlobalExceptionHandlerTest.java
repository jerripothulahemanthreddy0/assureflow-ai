package com.careerpilot.common.exception;

import com.careerpilot.module.application.service.JobService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class GlobalExceptionHandlerTest {

    private static final String LOGIN_URL = "/api/v1/auth/login";
    private static final String JOBS_URL = "/api/v1/jobs";
    private static final String RESUME_UPLOAD_URL = "/api/v1/resumes/upload-pdf";

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private JobService jobService;

    @Test
    @DisplayName("Malformed JSON body returns 400 with a safe message")
    void malformedJsonReturns400() throws Exception {
        mockMvc.perform(post(LOGIN_URL)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{not-valid-json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Invalid request body."));
    }

    @Test
    @DisplayName("Invalid UUID path variable returns 400")
    void invalidUuidReturns400() throws Exception {
        mockMvc.perform(get(JOBS_URL + "/not-a-uuid"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid request parameter."));
    }

    @Test
    @DisplayName("Unknown URL returns 404")
    @WithMockUser
    void unknownUrlReturns404() throws Exception {
        mockMvc.perform(get("/api/v1/unknown-endpoint"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Resource not found."));
    }

    @Test
    @DisplayName("Missing required request parameter returns 400")
    @WithMockUser
    void missingParameterReturns400() throws Exception {
        String roadmapId = UUID.randomUUID().toString();
        String nodeId = UUID.randomUUID().toString();

        mockMvc.perform(patch("/api/v1/roadmaps/" + roadmapId + "/nodes/" + nodeId))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Missing required request parameter."));
    }

    @Test
    @DisplayName("IllegalArgumentException returns a safe generic 400 without internal details")
    @WithMockUser
    void illegalArgumentReturnsSafe400() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file", "resume.txt", MediaType.TEXT_PLAIN_VALUE, "hello".getBytes());

        mockMvc.perform(multipart(RESUME_UPLOAD_URL).file(file))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("Invalid request."))
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("PDF"))));
    }

    @Test
    @DisplayName("Unexpected exception returns generic 500 without stack traces or internal details")
    void unexpectedReturnsGeneric500() throws Exception {
        when(jobService.searchJobs(any(), any(), any()))
                .thenThrow(new RuntimeException("boom jdbc password secret"));

        mockMvc.perform(get(JOBS_URL))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("An unexpected error occurred"))
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("boom"))))
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("jdbc"))))
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("com.careerpilot"))));
    }
}