package com.aurora.platform.user.dto;

import com.aurora.platform.user.enums.UserStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateUserStatusRequest(
        @NotNull(message = "请指定用户状态")
        UserStatus status
) {
}
