package backend.service;

import backend.model.FraudAlert;
import backend.model.Transaction;
import backend.repository.FraudAlertRepository;
import backend.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class FraudService {

    private static final BigDecimal LARGE_AMOUNT = new BigDecimal("5000.00");
    private static final long MAX_TRANSFERS_PER_MINUTE = 5;
    private static final long MAX_RECIPIENTS_IN_10_MIN = 3;

    private final FraudAlertRepository alertRepository;
    private final TransactionRepository transactionRepository;

    public FraudService(FraudAlertRepository alertRepository,
                        TransactionRepository transactionRepository) {
        this.alertRepository = alertRepository;
        this.transactionRepository = transactionRepository;
    }

    // Called right after a transfer is saved. It never blocks the transfer.
    public void check(Transaction tx) {
        Long senderId = tx.getFromUser().getId();

        // Rule 1: one very large transfer
        if (tx.getAmount().compareTo(LARGE_AMOUNT) >= 0) {
            flag(tx, "LARGE_AMOUNT",
                    "Single transfer of Rs " + tx.getAmount() + " (limit " + LARGE_AMOUNT + ")");
        }

        // Rule 2: too many transfers in one minute
        long lastMinute = transactionRepository.countByFromUserIdAndCreatedAtAfter(
                senderId, Instant.now().minus(1, ChronoUnit.MINUTES));
        if (lastMinute > MAX_TRANSFERS_PER_MINUTE) {
            flag(tx, "RAPID_TRANSFERS",
                    lastMinute + " transfers in the last minute (limit " + MAX_TRANSFERS_PER_MINUTE + ")");
        }

        // Rule 3: many different recipients in 10 minutes
        long recipients = transactionRepository.countDistinctRecipientsSince(
                senderId, Instant.now().minus(10, ChronoUnit.MINUTES));
        if (recipients > MAX_RECIPIENTS_IN_10_MIN) {
            flag(tx, "MANY_RECIPIENTS",
                    recipients + " different recipients in 10 minutes (limit " + MAX_RECIPIENTS_IN_10_MIN + ")");
        }
    }

    private void flag(Transaction tx, String rule, String details) {
        alertRepository.save(new FraudAlert(tx.getFromUser(), tx.getId(), rule, details));
    }
}