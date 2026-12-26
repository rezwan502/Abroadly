package com.abroadly;

import com.abroadly.config.AppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(AppProperties.class)
public class AbroadlyApplication {
    public static void main(String[] args) {
        SpringApplication.run(AbroadlyApplication.class, args);
    }
}
