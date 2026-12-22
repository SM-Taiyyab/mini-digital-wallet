package backend.controller;

import backend.auth.AuthInterceptor;
import backend.model.Transaction;
import backend.model.User;
import backend.repository.TransactionRepository;
import backend.service.TransferService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@RestController
public class TransactionController {

    private final TransferService transferService;
    private final TransactionRepository transactionRepository;

    public TransactionController(TransferService transferService, TransactionRepository transactionRepository) {
        this.transferService = transferService;
        this.transactionRepository = transactionRepository;
    }

    public record TransferRequest(
            @NotBlank String toUsername,
            @NotNull @DecimalMin("0.01") @Digits(integer = 12, fraction = 2) BigDecimal amount) {}

    public record TransferResponse(Long id, String toUsername, BigDecimal amount,
                                   String status, Instant createdAt, BigDecimal newBalance) {}

    public record TransactionItem(Long id, String type, String person, BigDecimal amount,
                                  String status, Instant createdAt) {}

    @PostMapping("/transfers")
    public ResponseEntity<TransferResponse> send(
            @RequestAttribute(AuthInterceptor.CURRENT_USER) User currentUser,
            @Valid @RequestBody TransferRequest request) {

        Transaction t = transferService.transfer(currentUser.getId(), request.toUsername(), request.amount());

        TransferResponse body = new TransferResponse(
                t.getId(), t.getToUser().getUsername(), t.getAmount(),
                t.getStatus(), t.getCreatedAt(), t.getFromUser().getBalance());
        return ResponseEntity.status(HttpStatus.CREATED).body(body);
    }

    @GetMapping("/transactions")
    public List<TransactionItem> history(
            @RequestAttribute(AuthInterceptor.CURRENT_USER) User currentUser) {

        Long id = currentUser.getId();
        return transactionRepository.findByFromUserIdOrToUserIdOrderByCreatedAtDesc(id, id).stream()
                .map(t -> {
                    boolean sent = t.getFromUser().getId().equals(id);
                    String person = sent ? t.getToUser().getName() : t.getFromUser().getName();
                    return new TransactionItem(t.getId(), sent ? "sent" : "received", person,
                            t.getAmount(), t.getStatus(), t.getCreatedAt());
                })
                .toList();
    }
}