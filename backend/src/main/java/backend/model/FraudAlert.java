package backend.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "fraud_alerts")
public class FraudAlert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id")
    private User user;

    private Long transactionId;

    @Column(nullable = false)
    private String rule;

    @Column(nullable = false)
    private String details;

    @Column(nullable = false)
    private String status = "OPEN";

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    protected FraudAlert() {}

    public FraudAlert(User user, Long transactionId, String rule, String details) {
        this.user = user;
        this.transactionId = transactionId;
        this.rule = rule;
        this.details = details;
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public Long getTransactionId() { return transactionId; }
    public String getRule() { return rule; }
    public String getDetails() { return details; }
    public String getStatus() { return status; }
    public Instant getCreatedAt() { return createdAt; }
    public void setStatus(String status) { this.status = status; }
}