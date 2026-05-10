package com.quizapp;

import com.quizapp.repository.UserRepository;
import com.quizapp.repository.CategoryRepository;
import com.quizapp.repository.QuestionRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class QuizApplicationTests {

    @Autowired private UserRepository userRepository;
    @Autowired private CategoryRepository categoryRepository;
    @Autowired private QuestionRepository questionRepository;

    @Test
    void contextLoads() {
        // Verifies the Spring context starts correctly
    }

    @Test
    void repositoriesAreAvailable() {
        assertThat(userRepository).isNotNull();
        assertThat(categoryRepository).isNotNull();
        assertThat(questionRepository).isNotNull();
    }
}
