package com.rockskay.auth.exception;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleAllExceptions(Exception ex) {
        System.err.println("🔥 Global Exception Caught: " + ex.getMessage());
        ex.printStackTrace();

        java.util.Map<String, Object> body = new java.util.HashMap<>();
        body.put("success", false);
        body.put("message", "Internal Server Error: " + (ex.getMessage() != null ? ex.getMessage() : "NULL MESSAGE"));
        body.put("error",
                ex.getMessage() != null ? ex.getMessage() : "No specific error message (NullPointerException?)");
        body.put("type", ex.getClass().getName());

        // Include stack trace summary for debugging
        if (ex.getCause() != null) {
            body.put("reason",
                    ex.getCause().getMessage() != null ? ex.getCause().getMessage() : ex.getCause().toString());
        } else {
            body.put("reason", "No root cause found. Check server logs for full stacktrace.");
        }

        // Add class name to reason for better identification
        body.put("exception_class", ex.getClass().getSimpleName());

        return ResponseEntity.internalServerError().body(body);
    }
}
