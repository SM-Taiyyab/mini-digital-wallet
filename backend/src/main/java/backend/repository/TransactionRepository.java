package backend.repository;

import backend.model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByFromUserIdOrToUserIdOrderByCreatedAtDesc(Long fromUserId, Long toUserId);
    long countByFromUserIdAndCreatedAtAfter(Long userId, java.time.Instant since);

    @org.springframework.data.jpa.repository.Query(
            "select count(distinct t.toUser.id) from Transaction t " +
                    "where t.fromUser.id = :userId and t.createdAt > :since")
    long countDistinctRecipientsSince(
            @org.springframework.data.repository.query.Param("userId") Long userId,
            @org.springframework.data.repository.query.Param("since") java.time.Instant since);
}
