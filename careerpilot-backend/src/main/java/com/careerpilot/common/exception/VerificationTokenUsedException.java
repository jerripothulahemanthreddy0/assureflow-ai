package com.careerpilot.common.exception;

public class VerificationTokenUsedException extends RuntimeException {
    public VerificationTokenUsedException(String message) {
        super(message);
    }
}