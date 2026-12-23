package backend.service;

import backend.exception.ApiException;
import backend.model.Transaction;
import backend.model.User;
import backend.repository.TransactionRepository;
import backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
public class TransferService {

    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final FraudService fraudService;

    public TransferService(UserRepository userRepository,
                           TransactionRepository transactionRepository,
                           FraudService fraudService) {
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.fraudService = fraudService;
    }

    @Transactional
    public Transaction transfer(Long senderId, String toUsername, BigDecimal amount) {
        User recipientRef = userRepository.findByUsername(toUsername.trim().toLowerCase())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Recipient not found"));

        if (recipientRef.getId().equals(senderId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "You cannot send money to yourself");
        }

        // Lock both rows, always in the same order, so two transfers cannot deadlock.
        Long firstId = Math.min(senderId, recipientRef.getId());
        Long secondId = Math.max(senderId, recipientRef.getId());
        User first = userRepository.findByIdForUpdate(firstId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        User second = userRepository.findByIdForUpdate(secondId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));

        User sender = first.getId().equals(senderId) ? first : second;
        User recipient = (sender == first) ? second : first;

        if (sender.getBalance().compareTo(amount) < 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Not enough balance");
        }

        sender.setBalance(sender.getBalance().subtract(amount));
        recipient.setBalance(recipient.getBalance().add(amount));

        Transaction transaction = new Transaction();
        transaction.setFromUser(sender);
        transaction.setToUser(recipient);
        transaction.setAmount(amount);
        transaction.setStatus("SUCCESS");

        Transaction saved = transactionRepository.save(transaction);
        fraudService.check(saved);
        return saved;
    }
}