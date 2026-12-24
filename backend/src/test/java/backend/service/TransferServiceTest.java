package backend.service;

import backend.exception.ApiException;
import backend.model.FraudAlert;
import backend.model.User;
import backend.repository.FraudAlertRepository;
import backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

// Each test runs inside a transaction that is rolled back at the end,
// so these tests leave no data behind in the database.
@SpringBootTest
@ActiveProfiles("local")
@Transactional
class TransferServiceTest {

    @Autowired
    private TransferService transferService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private FraudAlertRepository fraudAlertRepository;

    private User newUser(String balance) {
        User u = new User();
        u.setName("Test User");
        u.setUsername("t_" + UUID.randomUUID().toString().substring(0, 8));
        u.setPasswordHash("not-a-real-hash");
        u.setBalance(new BigDecimal(balance));
        return userRepository.save(u);
    }

    @Test
    void transferMovesMoneyBetweenUsers() {
        User sender = newUser("100.00");
        User recipient = newUser("50.00");

        transferService.transfer(sender.getId(), recipient.getUsername(), new BigDecimal("30.00"));

        assertEquals(0, new BigDecimal("70.00").compareTo(sender.getBalance()));
        assertEquals(0, new BigDecimal("80.00").compareTo(recipient.getBalance()));
    }

    @Test
    void notEnoughBalanceIsRejected() {
        User sender = newUser("10.00");
        User recipient = newUser("0.00");

        ApiException e = assertThrows(ApiException.class, () ->
                transferService.transfer(sender.getId(), recipient.getUsername(), new BigDecimal("50.00")));

        assertEquals(HttpStatus.BAD_REQUEST, e.getStatus());
        assertEquals("Not enough balance", e.getMessage());
    }

    @Test
    void unknownRecipientIsRejected() {
        User sender = newUser("100.00");

        ApiException e = assertThrows(ApiException.class, () ->
                transferService.transfer(sender.getId(), "nobody_" + UUID.randomUUID(), new BigDecimal("5.00")));

        assertEquals(HttpStatus.NOT_FOUND, e.getStatus());
    }

    @Test
    void sendingToYourselfIsRejected() {
        User sender = newUser("100.00");

        ApiException e = assertThrows(ApiException.class, () ->
                transferService.transfer(sender.getId(), sender.getUsername(), new BigDecimal("5.00")));

        assertEquals(HttpStatus.BAD_REQUEST, e.getStatus());
        assertEquals("You cannot send money to yourself", e.getMessage());
    }

    @Test
    void largeTransferCreatesFraudAlert() {
        User sender = newUser("10000.00");
        User recipient = newUser("0.00");

        transferService.transfer(sender.getId(), recipient.getUsername(), new BigDecimal("5000.00"));

        boolean flagged = fraudAlertRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(FraudAlert::getUser)
                .anyMatch(u -> u.getId().equals(sender.getId()));
        assertTrue(flagged);
    }
}