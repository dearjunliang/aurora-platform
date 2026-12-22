CREATE TABLE IF NOT EXISTS node_users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(32) NOT NULL,
    display_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    department VARCHAR(80) NOT NULL,
    role VARCHAR(16) NOT NULL DEFAULT 'MEMBER',
    status VARCHAR(16) NOT NULL DEFAULT 'ENABLED',
    password_hash VARCHAR(255) NOT NULL,
    version INT NOT NULL DEFAULT 0,
    deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_node_users_username UNIQUE (username),
    CONSTRAINT uk_node_users_email UNIQUE (email)
);
--> statement-breakpoint
CREATE INDEX idx_node_users_department ON node_users (department);
--> statement-breakpoint
CREATE INDEX idx_node_users_status ON node_users (status);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS node_auth_sessions (
    id VARCHAR(36) PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token_hash CHAR(64) NOT NULL,
    expires_at TIMESTAMP(6) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_node_auth_sessions_token_hash UNIQUE (token_hash),
    CONSTRAINT fk_node_auth_sessions_user FOREIGN KEY (user_id) REFERENCES node_users(id) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX idx_node_auth_sessions_user_id ON node_auth_sessions (user_id);
--> statement-breakpoint
CREATE INDEX idx_node_auth_sessions_expires_at ON node_auth_sessions (expires_at);