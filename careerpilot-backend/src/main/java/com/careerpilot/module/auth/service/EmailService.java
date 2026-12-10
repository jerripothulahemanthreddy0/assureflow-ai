package com.careerpilot.module.auth.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Slf4j
@Service
public class EmailService {

    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    @Value("${spring.mail.host:}")
    private String mailHost;

    @Value("${app.mail.from:}")
    private String mailFrom;

    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    public EmailService(ObjectProvider<JavaMailSender> mailSenderProvider) {
        this.mailSenderProvider = mailSenderProvider;
    }

    public boolean sendVerificationEmail(String to, String rawToken) {
        String verifyUrl = frontendUrl + "/verify-email?token=" + rawToken;
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();

        if (!StringUtils.hasText(mailHost) || mailSender == null) {
            log.warn("Mail is not configured (MAIL_HOST empty). Verification email for {} was NOT sent. Verify URL prepared but not delivered.", to);
            return false;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(StringUtils.hasText(mailFrom) ? mailFrom : "no-reply@careerpilot.local");
            message.setTo(to);
            message.setSubject("Verify your CareerPilot email");
            message.setText(
                    "Welcome to CareerPilot!\n\n"
                    + "Please verify your email address by opening the link below:\n"
                    + verifyUrl + "\n\n"
                    + "Your CareerPilot email verification link is valid for 1 hour. Please verify your email before it expires.\n\n"
                    + "If you did not create an account, you can ignore this email.\n\n"
                    + "— The CareerPilot Team"
            );
            mailSender.send(message);
            log.info("Verification email sent to {}", to);
            return true;
        } catch (Exception e) {
            log.error("Failed to send verification email to {}: {}", to, e.getMessage());
            return false;
        }
    }
}