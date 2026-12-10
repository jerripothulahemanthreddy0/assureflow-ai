package com.careerpilot.common.exception;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.ResponseEntity;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

class IllegalStateExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    @DisplayName("IllegalStateException maps to 409 with a safe generic message")
    void illegalStateReturnsConflict() {
        ResponseEntity<com.careerpilot.common.ApiResponse<Void>> response =
                handler.handleIllegalState(new IllegalStateException("invalid transition"));

        assertEquals(409, response.getStatusCode().value());
        assertNotNull(response.getBody());
        assertEquals("The requested operation is not allowed in the current state.",
                response.getBody().getMessage());
    }
}