package com.aurora.platform.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI auroraOpenApi() {
        return new OpenAPI().info(new Info()
                .title("Aurora Platform API")
                .version("v1")
                .description("核心领域服务接口。所有响应均包含 traceId，错误响应不暴露服务端堆栈。"));
    }
}
