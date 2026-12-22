package com.aurora.platform.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Schema(description = "创建用户请求")
public record CreateUserRequest(
        @NotBlank(message = "请输入登录名")
        @Pattern(regexp = "^[A-Za-z][A-Za-z0-9_]{2,31}$", message = "登录名需以字母开头，并使用 3–32 位字母、数字或下划线")
        String username,

        @NotBlank(message = "请输入显示名称")
        @Size(max = 50, message = "显示名称不能超过 50 个字符")
        String displayName,

        @NotBlank(message = "请输入邮箱")
        @Email(message = "邮箱格式不正确")
        @Size(max = 100, message = "邮箱不能超过 100 个字符")
        String email,

        @NotBlank(message = "请输入所属团队")
        @Size(max = 80, message = "所属团队不能超过 80 个字符")
        String department
) {
}
