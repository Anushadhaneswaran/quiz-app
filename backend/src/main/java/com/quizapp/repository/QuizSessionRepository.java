package com.quizapp.repository;

import com.quizapp.entity.QuizSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface QuizSessionRepository extends JpaRepository<QuizSession, Long> {
    List<QuizSession> findByUserIdOrderByCompletedAtDesc(Long userId);

    @Query("SELECT AVG(qs.score) FROM QuizSession qs WHERE qs.user.id = :userId")
    Double findAverageScoreByUserId(@Param("userId") Long userId);

    @Query("SELECT COUNT(qs) FROM QuizSession qs WHERE qs.user.id = :userId")
    Long countByUserId(@Param("userId") Long userId);

    List<QuizSession> findTop10ByOrderByScoreDesc();
}
