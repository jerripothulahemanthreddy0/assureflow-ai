package com.careerpilot.module.user.service;

import com.careerpilot.module.user.dto.CreateRecruiterRequest;
import com.careerpilot.module.user.dto.UserDto;

public interface AdminRecruiterService {

    UserDto createOrPromote(CreateRecruiterRequest request);
}