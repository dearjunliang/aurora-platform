package com.aurora.platform.user.service.impl;

import com.aurora.platform.common.error.BusinessException;
import com.aurora.platform.user.dto.CreateUserRequest;
import com.aurora.platform.user.entity.UserEntity;
import com.aurora.platform.user.enums.UserStatus;
import com.aurora.platform.user.mapper.UserMapper;
import com.aurora.platform.user.service.UserService;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.spring.service.impl.ServiceImpl;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class UserServiceImpl extends ServiceImpl<UserMapper, UserEntity> implements UserService {

    @Override
    public Page<UserEntity> pageUsers(long page, long pageSize, String keyword) {
        LambdaQueryWrapper<UserEntity> query = Wrappers.lambdaQuery();
        if (StringUtils.hasText(keyword)) {
            String normalized = keyword.trim();
            query.and(wrapper -> wrapper
                    .like(UserEntity::getUsername, normalized)
                    .or()
                    .like(UserEntity::getDisplayName, normalized)
                    .or()
                    .like(UserEntity::getEmail, normalized));
        }
        query.orderByDesc(UserEntity::getCreatedAt).orderByDesc(UserEntity::getId);
        return page(new Page<>(page, pageSize), query);
    }

    @Override
    @Transactional
    public UserEntity createUser(CreateUserRequest request) {
        String username = request.username().trim();
        String email = request.email().trim();
        if (lambdaQuery().eq(UserEntity::getUsername, username).count() > 0) {
            throw BusinessException.conflict("登录名已存在");
        }
        if (lambdaQuery().eq(UserEntity::getEmail, email).count() > 0) {
            throw BusinessException.conflict("邮箱已存在");
        }

        UserEntity entity = new UserEntity();
        entity.setUsername(username);
        entity.setDisplayName(request.displayName().trim());
        entity.setEmail(email);
        entity.setDepartment(request.department().trim());
        entity.setStatus(UserStatus.ENABLED);
        save(entity);
        return getById(entity.getId());
    }

    @Override
    @Transactional
    public UserEntity updateStatus(Long id, UserStatus status) {
        UserEntity entity = getById(id);
        if (entity == null) {
            throw BusinessException.notFound("用户不存在或已删除");
        }
        entity.setStatus(status);
        if (!updateById(entity)) {
            throw BusinessException.conflict("用户已被其他请求修改，请刷新后重试");
        }
        return getById(id);
    }
}
