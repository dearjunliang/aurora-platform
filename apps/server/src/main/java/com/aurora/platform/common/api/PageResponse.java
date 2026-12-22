package com.aurora.platform.common.api;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;
import java.util.function.Function;

public record PageResponse<T>(
        List<T> list,
        long total,
        long page,
        long pageSize
) {

    public static <E, T> PageResponse<T> from(Page<E> source, Function<E, T> mapper) {
        return new PageResponse<>(
                source.getRecords().stream().map(mapper).toList(),
                source.getTotal(),
                source.getCurrent(),
                source.getSize()
        );
    }
}
