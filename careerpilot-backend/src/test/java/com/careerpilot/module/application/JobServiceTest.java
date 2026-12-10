package com.careerpilot.module.application;

import com.careerpilot.module.application.dto.JobDto;
import com.careerpilot.module.application.entity.Job;
import com.careerpilot.module.application.entity.SavedJob;
import com.careerpilot.module.application.repository.JobRepository;
import com.careerpilot.module.application.repository.SavedJobRepository;
import com.careerpilot.module.application.service.JobServiceImpl;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JobServiceTest {

    @Mock
    private JobRepository jobRepository;

    @Mock
    private SavedJobRepository savedJobRepository;

    @InjectMocks
    private JobServiceImpl jobService;

    @Test
    @DisplayName("Should search and retrieve list of jobs")
    void testSearchJobs() {
        Job job = Job.builder()
                .id(UUID.randomUUID())
                .title("Full Stack Developer")
                .companyName("Acme Corp")
                .location("Remote")
                .employmentType("FULL_TIME")
                .salaryRange("$120k-$150k")
                .build();

        when(jobRepository.searchJobs("Developer", null, null)).thenReturn(List.of(job));

        List<JobDto> results = jobService.searchJobs("Developer", null, null);

        assertNotNull(results);
        assertEquals(1, results.size());
        assertEquals("Full Stack Developer", results.get(0).getTitle());
    }

    @Test
    @DisplayName("Should create job successfully")
    void testCreateJob() {
        JobDto dto = JobDto.builder()
                .title("Backend Engineer")
                .companyName("Cloud Inc")
                .location("New York")
                .build();

        Job savedJob = Job.builder()
                .id(UUID.randomUUID())
                .title("Backend Engineer")
                .companyName("Cloud Inc")
                .location("New York")
                .build();

        when(jobRepository.save(any(Job.class))).thenReturn(savedJob);

        JobDto created = jobService.createJob(dto);

        assertNotNull(created);
        assertEquals("Backend Engineer", created.getTitle());
        verify(jobRepository, times(1)).save(any(Job.class));
    }

    @Test
    @DisplayName("Should save and bookmark a job for user")
    void testSaveJob() {
        UUID userId = UUID.randomUUID();
        UUID jobId = UUID.randomUUID();
        Job job = Job.builder()
                .id(jobId)
                .title("Staff Java Engineer")
                .companyName("ScaleCo")
                .build();

        when(jobRepository.findById(jobId)).thenReturn(Optional.of(job));
        when(savedJobRepository.existsByUserIdAndJobId(userId, jobId)).thenReturn(false);

        JobDto result = jobService.saveJob(userId, jobId);

        assertNotNull(result);
        assertEquals("Staff Java Engineer", result.getTitle());
        verify(savedJobRepository, times(1)).save(any(SavedJob.class));
    }
}
