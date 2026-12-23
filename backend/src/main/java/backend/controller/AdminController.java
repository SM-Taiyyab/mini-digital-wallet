package backend.controller;

import backend.exception.ApiException;
import backend.model.User;
import backend.repository.FraudAlertRepository;
import backend.repository.TransactionRepository;
import backend.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final FraudAlertRepository fraudAlertRepository;

    public AdminController(UserRepository userRepository,
                           TransactionRepository transactionRepository,
                           FraudAlertRepository fraudAlertRepository) {
        this.userRepository = userRepository;
        this.transactionRepository = transactionRepository;
        this.fraudAlertRepository = fraudAlertRepository;
    }

    record UserRow(Long id, String name, String username, BigDecimal balance, String role) {}

    record TransactionRow(Long id, String from, String to, BigDecimal amount,
                          String status, Instant createdAt) {}

    record AlertRow(Long id, String username, Long transactionId, String rule,
                    String details, String status, Instant createdAt) {}

    @GetMapping("/users")
    public List<UserRow> users(HttpServletRequest request) {
        requireAdmin(request);
        return userRepository.findAll(Sort.by("id")).stream()
                .map(u -> new UserRow(u.getId(), u.getName(), u.getUsername(),
                        u.getBalance(), u.getRole()))
                .toList();
    }

    @GetMapping("/transactions")
    public List<TransactionRow> transactions(HttpServletRequest request) {
        requireAdmin(request);
        return transactionRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt")).stream()
                .map(t -> new TransactionRow(t.getId(), t.getFromUser().getUsername(),
                        t.getToUser().getUsername(), t.getAmount(), t.getStatus(), t.getCreatedAt()))
                .toList();
    }

    @GetMapping("/fraud-alerts")
    public List<AlertRow> fraudAlerts(HttpServletRequest request) {
        requireAdmin(request);
        return fraudAlertRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(a -> new AlertRow(a.getId(), a.getUser().getUsername(), a.getTransactionId(),
                        a.getRule(), a.getDetails(), a.getStatus(), a.getCreatedAt()))
                .toList();
    }

    private void requireAdmin(HttpServletRequest request) {
        User current = (User) request.getAttribute("currentUser");
        if (current == null || !"ADMIN".equals(current.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Admins only");
        }
    }
}