package com.ssafy.aida.support;

import java.util.concurrent.ConcurrentHashMap;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.session.config.annotation.web.http.EnableSpringHttpSession;
import org.springframework.session.MapSession;
import org.springframework.session.SessionRepository;
import org.springframework.session.MapSessionRepository;

@Configuration
@EnableSpringHttpSession
public class TestSessionConfig {

    @Bean
    @Primary
    public SessionRepository<MapSession> sessionRepository() {
        return new MapSessionRepository(new ConcurrentHashMap<>());
    }
}
