package com.aurora.platform.user.controller;

import com.aurora.platform.common.api.ApiResponse;
import com.aurora.platform.common.api.PageResponse;
import com.aurora.platform.user.dto.CreateUserRequest;
import com.aurora.platform.user.dto.UpdateUserStatusRequest;
import com.aurora.platform.user.entity.UserEntity;
import com.aurora.platform.user.service.UserService;
import com.aurora.platform.user.vo.UserResponse;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "用户管理")
@Validated
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @Operation(summary = "分页查询用户")
    @GetMapping
    public ApiResponse<PageResponse<UserResponse>> pageUsers(
            @RequestParam(defaultValue = "1") @Min(value = 1, message = "页码必须大于等于 1") long page,
            @RequestParam(defaultValue = "10") @Min(value = 1, message = "每页至少 1 条") @Max(value = 100, message = "每页最多 100 条") long pageSize,
            @RequestParam(required = false) @Size(max = 100, message = "搜索词不能超过 100 个字符") String keyword
    ) {
        Page<UserEntity> result = userService.pageUsers(page, pageSize, keyword);
        return ApiResponse.ok(PageResponse.from(result, UserResponse::from));
    }

    @Operation(summary = "创建用户")
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<UserResponse> createUser(@Valid @RequestBody CreateUserRequest request) {
        return ApiResponse.ok(UserResponse.from(userService.createUser(request)));
    }

    @Operation(summary = "更新用户状态")
    @PatchMapping("/{id}/status")
    public ApiResponse<UserResponse> updateStatus(
            @PathVariable @Min(value = 1, message = "用户 ID 不合法") Long id,
            @Valid @RequestBody UpdateUserStatusRequest request
    ) {
        return ApiResponse.ok(UserResponse.from(userService.updateStatus(id, request.status())));
    }

    @Operation(summary = "逻辑删除用户")
    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteUser(@PathVariable @Min(value = 1, message = "用户 ID 不合法") Long id) {
        if (!userService.removeById(id)) {
            throw com.aurora.platform.common.error.BusinessException.notFound("用户不存在或已删除");
        }
        return ApiResponse.ok();
    }
}
