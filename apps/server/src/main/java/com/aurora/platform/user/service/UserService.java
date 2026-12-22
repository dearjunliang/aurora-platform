package com.aurora.platform.user.service;

import com.aurora.platform.user.dto.CreateUserRequest;
import com.aurora.platform.user.entity.UserEntity;
import com.aurora.platform.user.enums.UserStatus;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.spring.service.IService;

public interface UserService extends IService<UserEntity> {

    Page<UserEntity> pageUsers(long page, long pageSize, String keyword);

    UserEntity createUser(CreateUserRequest request);

    UserEntity updateStatus(Long id, UserStatus status);
}
