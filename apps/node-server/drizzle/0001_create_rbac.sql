CREATE TABLE IF NOT EXISTS node_menus (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    parent_id BIGINT NULL,
    name VARCHAR(64) NOT NULL,
    title VARCHAR(50) NOT NULL,
    path VARCHAR(160) NOT NULL DEFAULT '',
    icon VARCHAR(50) NOT NULL DEFAULT '',
    type VARCHAR(16) NOT NULL,
    permission VARCHAR(100) NULL,
    sort_order INT NOT NULL DEFAULT 0,
    visible BOOLEAN NOT NULL DEFAULT TRUE,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    built_in BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_node_menus_name UNIQUE (name)
);
--> statement-breakpoint
CREATE INDEX idx_node_menus_parent_sort ON node_menus (parent_id, sort_order);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS node_roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(32) NOT NULL,
    name VARCHAR(50) NOT NULL,
    description VARCHAR(200) NOT NULL DEFAULT '',
    built_in BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_node_roles_code UNIQUE (code)
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS node_role_menus (
    role_id BIGINT NOT NULL,
    menu_id BIGINT NOT NULL,
    PRIMARY KEY (role_id, menu_id),
    CONSTRAINT fk_node_role_menus_role FOREIGN KEY (role_id) REFERENCES node_roles(id) ON DELETE CASCADE,
    CONSTRAINT fk_node_role_menus_menu FOREIGN KEY (menu_id) REFERENCES node_menus(id) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX idx_node_role_menus_menu_id ON node_role_menus (menu_id);