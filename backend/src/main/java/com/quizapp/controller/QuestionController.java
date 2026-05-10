package com.quizapp.controller;

import com.quizapp.entity.Category;
import com.quizapp.entity.Question;
import com.quizapp.repository.CategoryRepository;
import com.quizapp.repository.QuestionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/questions")
public class QuestionController {

    @Autowired private QuestionRepository questionRepository;
    @Autowired private CategoryRepository categoryRepository;

    private Map<String, Object> mapQuestion(Question q, boolean includeAnswer) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", q.getId());
        map.put("questionText", q.getQuestionText());
        map.put("optionA", q.getOptionA());
        map.put("optionB", q.getOptionB());
        map.put("optionC", q.getOptionC());
        map.put("optionD", q.getOptionD());
        map.put("difficulty", q.getDifficulty() != null ? q.getDifficulty().name() : "MEDIUM");
        map.put("categoryId", q.getCategory() != null ? q.getCategory().getId() : null);
        map.put("categoryName", q.getCategory() != null ? q.getCategory().getName() : null);
        if (includeAnswer) map.put("correctAnswer", q.getCorrectAnswer() != null ? q.getCorrectAnswer().name() : null);
        return map;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAllQuestions() {
        return ResponseEntity.ok(questionRepository.findAll().stream()
                .map(q -> mapQuestion(q, true)).collect(Collectors.toList()));
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<?> getByCategory(@PathVariable Long categoryId) {
        return ResponseEntity.ok(questionRepository.findByCategoryId(categoryId).stream()
                .map(q -> mapQuestion(q, false)).collect(Collectors.toList()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getQuestion(@PathVariable Long id) {
        return questionRepository.findById(id)
                .map(q -> ResponseEntity.ok(mapQuestion(q, true)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createQuestion(@RequestBody Map<String, Object> request) {
        Object catIdObj = request.get("categoryId");
        if (catIdObj == null) return ResponseEntity.badRequest().body("categoryId is required");

        Long categoryId = Long.valueOf(catIdObj.toString());
        Optional<Category> categoryOpt = categoryRepository.findById(categoryId);
        if (categoryOpt.isEmpty()) return ResponseEntity.badRequest().body("Category not found");

        try {
            Question question = Question.builder()
                    .category(categoryOpt.get())
                    .questionText((String) request.get("questionText"))
                    .optionA((String) request.get("optionA"))
                    .optionB((String) request.get("optionB"))
                    .optionC((String) request.get("optionC"))
                    .optionD((String) request.get("optionD"))
                    .correctAnswer(Question.AnswerOption.valueOf(request.get("correctAnswer").toString()))
                    .difficulty(Question.Difficulty.valueOf(
                            request.getOrDefault("difficulty", "MEDIUM").toString()))
                    .build();
            return ResponseEntity.ok(mapQuestion(questionRepository.save(question), true));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Invalid request: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateQuestion(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        return questionRepository.findById(id).map(q -> {
            if (request.containsKey("questionText")) q.setQuestionText((String) request.get("questionText"));
            if (request.containsKey("optionA")) q.setOptionA((String) request.get("optionA"));
            if (request.containsKey("optionB")) q.setOptionB((String) request.get("optionB"));
            if (request.containsKey("optionC")) q.setOptionC((String) request.get("optionC"));
            if (request.containsKey("optionD")) q.setOptionD((String) request.get("optionD"));
            if (request.containsKey("correctAnswer"))
                q.setCorrectAnswer(Question.AnswerOption.valueOf(request.get("correctAnswer").toString()));
            if (request.containsKey("difficulty"))
                q.setDifficulty(Question.Difficulty.valueOf(request.get("difficulty").toString()));
            if (request.containsKey("categoryId") && request.get("categoryId") != null) {
                categoryRepository.findById(Long.valueOf(request.get("categoryId").toString()))
                        .ifPresent(q::setCategory);
            }
            return ResponseEntity.ok(mapQuestion(questionRepository.save(q), true));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteQuestion(@PathVariable Long id) {
        if (!questionRepository.existsById(id)) return ResponseEntity.notFound().build();
        questionRepository.deleteById(id);
        return ResponseEntity.ok("Question deleted");
    }
}
