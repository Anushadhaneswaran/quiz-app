package com.quizapp.controller;

import com.quizapp.entity.*;
import com.quizapp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/quiz")
public class QuizController {

    @Autowired private QuestionRepository questionRepository;
    @Autowired private QuizSessionRepository sessionRepository;
    @Autowired private QuizAnswerRepository answerRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private CategoryRepository categoryRepository;

    @PostMapping("/start")
    public ResponseEntity<?> startQuiz(@RequestBody Map<String, Object> request, Authentication auth) {
        User user = userRepository.findByUsername(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        int numQuestions = Integer.parseInt(request.getOrDefault("numberOfQuestions", 10).toString());
        List<Question> questions;

        if (request.containsKey("categoryId") && request.get("categoryId") != null) {
            Long categoryId = Long.valueOf(request.get("categoryId").toString());
            questions = questionRepository.findRandomByCategory(categoryId, numQuestions);
        } else {
            questions = questionRepository.findRandom(numQuestions);
        }

        if (questions.isEmpty()) return ResponseEntity.badRequest().body("No questions available");

        Category category = (request.containsKey("categoryId") && request.get("categoryId") != null)
                ? categoryRepository.findById(Long.valueOf(request.get("categoryId").toString())).orElse(null)
                : null;

        QuizSession session = QuizSession.builder()
                .user(user)
                .category(category)
                .totalQuestions(questions.size())
                .correctAnswers(0)
                .score(0.0)
                .build();
        sessionRepository.save(session);

        List<Map<String, Object>> questionList = questions.stream().map(q -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", q.getId());
            map.put("questionText", q.getQuestionText());
            map.put("optionA", q.getOptionA());
            map.put("optionB", q.getOptionB());
            map.put("optionC", q.getOptionC());
            map.put("optionD", q.getOptionD());
            map.put("difficulty", q.getDifficulty());
            map.put("categoryName", q.getCategory() != null ? q.getCategory().getName() : "General");
            return map;
        }).collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("sessionId", session.getId());
        response.put("questions", questionList);
        response.put("totalQuestions", questions.size());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/submit")
    public ResponseEntity<?> submitQuiz(@RequestBody Map<String, Object> request, Authentication auth) {
        Long sessionId = Long.valueOf(request.get("sessionId").toString());
        Map<String, String> answers = (Map<String, String>) request.get("answers");
        int timeTaken = Integer.parseInt(request.getOrDefault("timeTaken", 0).toString());

        QuizSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (!session.getUser().getUsername().equals(auth.getName()))
            return ResponseEntity.status(403).body("Unauthorized");

        int correct = 0;
        List<Map<String, Object>> reviewAnswers = new ArrayList<>();

        for (Map.Entry<String, String> entry : answers.entrySet()) {
            Long questionId = Long.valueOf(entry.getKey());
            String selectedAnswer = entry.getValue();

            Question question = questionRepository.findById(questionId).orElse(null);
            if (question == null) continue;

            boolean isCorrect = selectedAnswer != null &&
                    question.getCorrectAnswer().name().equals(selectedAnswer);
            if (isCorrect) correct++;

            QuizAnswer quizAnswer = QuizAnswer.builder()
                    .session(session)
                    .question(question)
                    .selectedAnswer(selectedAnswer != null ? Question.AnswerOption.valueOf(selectedAnswer) : null)
                    .isCorrect(isCorrect)
                    .build();
            answerRepository.save(quizAnswer);

            Map<String, Object> reviewMap = new HashMap<>();
            reviewMap.put("questionId", questionId);
            reviewMap.put("questionText", question.getQuestionText());
            reviewMap.put("selectedAnswer", selectedAnswer);
            reviewMap.put("correctAnswer", question.getCorrectAnswer().name());
            reviewMap.put("isCorrect", isCorrect);
            reviewMap.put("optionA", question.getOptionA());
            reviewMap.put("optionB", question.getOptionB());
            reviewMap.put("optionC", question.getOptionC());
            reviewMap.put("optionD", question.getOptionD());
            reviewAnswers.add(reviewMap);
        }

        double score = session.getTotalQuestions() > 0
                ? (double) correct / session.getTotalQuestions() * 100 : 0;

        session.setCorrectAnswers(correct);
        session.setScore(score);
        session.setTimeTaken(timeTaken);
        sessionRepository.save(session);

        Map<String, Object> result = new HashMap<>();
        result.put("sessionId", session.getId());
        result.put("totalQuestions", session.getTotalQuestions());
        result.put("correctAnswers", correct);
        result.put("score", score);
        result.put("timeTaken", timeTaken);
        result.put("completedAt", session.getCompletedAt());
        result.put("categoryName", session.getCategory() != null ? session.getCategory().getName() : "Mixed");
        result.put("answers", reviewAnswers);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/history")
    public ResponseEntity<?> getHistory(Authentication auth) {
        User user = userRepository.findByUsername(auth.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<Map<String, Object>> history = sessionRepository
                .findByUserIdOrderByCompletedAtDesc(user.getId()).stream()
                .map(session -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", session.getId());
                    map.put("categoryName", session.getCategory() != null ? session.getCategory().getName() : "Mixed");
                    map.put("score", session.getScore());
                    map.put("totalQuestions", session.getTotalQuestions());
                    map.put("correctAnswers", session.getCorrectAnswers());
                    map.put("timeTaken", session.getTimeTaken());
                    map.put("completedAt", session.getCompletedAt());
                    return map;
                }).collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("sessions", history);
        response.put("totalQuizzes", history.size());
        response.put("averageScore", sessionRepository.findAverageScoreByUserId(user.getId()));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/session/{sessionId}")
    public ResponseEntity<?> getSessionDetails(@PathVariable Long sessionId, Authentication auth) {
        QuizSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));

        if (!session.getUser().getUsername().equals(auth.getName()) &&
                !auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN")))
            return ResponseEntity.status(403).body("Unauthorized");

        List<Map<String, Object>> reviewAnswers = answerRepository.findBySessionId(sessionId).stream()
                .map(a -> {
                    Question q = a.getQuestion();
                    Map<String, Object> map = new HashMap<>();
                    map.put("questionId", q.getId());
                    map.put("questionText", q.getQuestionText());
                    map.put("selectedAnswer", a.getSelectedAnswer() != null ? a.getSelectedAnswer().name() : null);
                    map.put("correctAnswer", q.getCorrectAnswer().name());
                    map.put("isCorrect", a.getIsCorrect());
                    map.put("optionA", q.getOptionA());
                    map.put("optionB", q.getOptionB());
                    map.put("optionC", q.getOptionC());
                    map.put("optionD", q.getOptionD());
                    return map;
                }).collect(Collectors.toList());

        Map<String, Object> result = new HashMap<>();
        result.put("sessionId", session.getId());
        result.put("totalQuestions", session.getTotalQuestions());
        result.put("correctAnswers", session.getCorrectAnswers());
        result.put("score", session.getScore());
        result.put("timeTaken", session.getTimeTaken());
        result.put("completedAt", session.getCompletedAt());
        result.put("categoryName", session.getCategory() != null ? session.getCategory().getName() : "Mixed");
        result.put("answers", reviewAnswers);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<?> getLeaderboard() {
        List<Map<String, Object>> leaderboard = sessionRepository.findTop10ByOrderByScoreDesc().stream()
                .map(s -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("username", s.getUser().getUsername());
                    map.put("score", s.getScore());
                    map.put("totalQuestions", s.getTotalQuestions());
                    map.put("correctAnswers", s.getCorrectAnswers());
                    map.put("completedAt", s.getCompletedAt());
                    map.put("categoryName", s.getCategory() != null ? s.getCategory().getName() : "Mixed");
                    return map;
                }).collect(Collectors.toList());
        return ResponseEntity.ok(leaderboard);
    }

    // Admin: get all sessions
    @GetMapping("/admin/sessions")
    public ResponseEntity<?> getAllSessions() {
        return ResponseEntity.ok(sessionRepository.findAll().stream()
                .map(s -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", s.getId());
                    map.put("username", s.getUser().getUsername());
                    map.put("category", s.getCategory() != null ? s.getCategory().getName() : "Mixed");
                    map.put("score", s.getScore());
                    map.put("totalQuestions", s.getTotalQuestions());
                    map.put("correctAnswers", s.getCorrectAnswers());
                    map.put("completedAt", s.getCompletedAt());
                    return map;
                }).collect(Collectors.toList()));
    }
}
