<script setup lang="ts">
import type { CreateUserRequest, RoleOption, User, UserStatus } from '@aurora/shared';
import { formatDateTime } from '@aurora/shared';
import { Plus, Refresh, Search } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import { onMounted, reactive, ref } from 'vue';
import { AuEmptyState, AuPageHeader, AuStatusBadge } from '@aurora/ui';
import { errorMessage, getRoleOptions } from '@/api/rbac';
import { createUser, deleteUser, getUsers, updateUserRole, updateUserStatus } from '@/api/user';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';

const auth = useAuthStore();
const navigation = useNavigationStore();
const loading = ref(false);
const submitting = ref(false);
const loadError = ref('');
const users = ref<User[]>([]);
const roleOptions = ref<RoleOption[]>([]);
const total = ref(0);
const dialogVisible = ref(false);
const formRef = ref<FormInstance>();
const query = reactive({ page: 1, pageSize: 10, keyword: '' });
const form = reactive<CreateUserRequest>({
  username: '',
  displayName: '',
  email: '',
  department: '',
  password: '',
  role: 'MEMBER',
});
const rules: FormRules<CreateUserRequest> = {
  username: [
    { required: true, message: '请输入登录名', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z][a-zA-Z0-9_]{2,31}$/,
      message: '以字母开头，使用 3–32 位字母、数字或下划线',
      trigger: 'blur',
    },
  ],
  displayName: [{ required: true, message: '请输入显示名称', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' },
  ],
  department: [{ required: true, message: '请输入所属团队', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入初始密码', trigger: 'blur' },
    { min: 8, message: '初始密码至少 8 位', trigger: 'blur' },
  ],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
};

function roleName(code: string): string {
  return roleOptions.value.find((role) => role.code === code)?.name ?? code;
}

async function loadUsers(): Promise<void> {
  loading.value = true;
  loadError.value = '';
  try {
    const result = await getUsers(query);
    users.value = result.list;
    total.value = result.total;
  } catch (error) {
    users.value = [];
    loadError.value = errorMessage(error);
  } finally {
    loading.value = false;
  }
}

async function loadRoleOptions(): Promise<void> {
  try {
    roleOptions.value = await getRoleOptions();
  } catch (error) {
    ElMessage.error(errorMessage(error));
  }
}

function resetForm(): void {
  Object.assign(form, {
    username: '',
    displayName: '',
    email: '',
    department: '',
    password: '',
    role: 'MEMBER',
  });
  formRef.value?.clearValidate();
}

async function submitUser(): Promise<void> {
  if (!formRef.value) return;
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;
  submitting.value = true;
  try {
    await createUser(form);
    ElMessage.success('用户已创建');
    dialogVisible.value = false;
    resetForm();
    query.page = 1;
    await loadUsers();
  } catch (error) {
    ElMessage.error(errorMessage(error));
  } finally {
    submitting.value = false;
  }
}

async function changeStatus(user: User, status: UserStatus): Promise<void> {
  try {
    const updated = await updateUserStatus(user.id, { status });
    Object.assign(user, updated);
    ElMessage.success(status === 'ENABLED' ? '用户已启用' : '用户已停用');
  } catch (error) {
    ElMessage.error(errorMessage(error));
  }
}

async function changeRole(user: User, role: string): Promise<void> {
  if (role === user.role) return;
  try {
    const updated = await updateUserRole(user.id, role);
    Object.assign(user, updated);
    ElMessage.success('用户角色已更新');
  } catch (error) {
    ElMessage.error(errorMessage(error));
    await loadUsers();
  }
}

async function removeUser(user: User): Promise<void> {
  try {
    await ElMessageBox.confirm(
      `确认删除用户“${user.displayName}”？该操作会逻辑删除并停用账号。`,
      '删除用户',
      {
        type: 'warning',
        confirmButtonText: '删除',
        cancelButtonText: '取消',
      },
    );
  } catch {
    return;
  }
  try {
    await deleteUser(user.id);
    ElMessage.success('用户已删除');
    await loadUsers();
  } catch (error) {
    ElMessage.error(errorMessage(error));
  }
}

onMounted(async () => {
  await Promise.all([loadUsers(), loadRoleOptions()]);
});
</script>

<template>
  <div>
    <AuPageHeader
      eyebrow="SYSTEM / USERS"
      title="用户管理"
      description="维护平台账号、角色和启停状态。操作按钮由菜单按钮权限控制，后端同步执行权限校验。"
    >
      <template #actions>
        <el-button
          v-if="navigation.can('system:user:create')"
          type="primary"
          :icon="Plus"
          @click="dialogVisible = true"
          >新增用户</el-button
        >
      </template>
    </AuPageHeader>

    <section class="user-panel">
      <div class="user-toolbar">
        <el-input
          v-model="query.keyword"
          placeholder="搜索登录名、姓名或邮箱"
          clearable
          :prefix-icon="Search"
          @keyup.enter="
            query.page = 1;
            loadUsers();
          "
          @clear="
            query.page = 1;
            loadUsers();
          "
        />
        <el-button
          :icon="Search"
          @click="
            query.page = 1;
            loadUsers();
          "
          >查询</el-button
        >
        <el-button
          text
          :icon="Refresh"
          :loading="loading"
          aria-label="刷新用户列表"
          @click="loadUsers()"
        />
      </div>

      <el-alert v-if="loadError" :title="loadError" type="error" :closable="false" show-icon>
        <template #default
          ><el-button link type="danger" @click="loadUsers">重新加载</el-button></template
        >
      </el-alert>

      <el-table v-else v-loading="loading" :data="users" row-key="id" class="user-table">
        <el-table-column label="用户" min-width="190">
          <template #default="{ row }">
            <div class="user-identity">
              <span>{{ row.displayName.slice(0, 1) }}</span>
              <div>
                <strong>{{ row.displayName }}</strong><small>@{{ row.username }}</small>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" min-width="200" />
        <el-table-column prop="department" label="所属团队" min-width="120" />
        <el-table-column label="角色" width="160">
          <template #default="{ row }">
            <el-select
              v-if="navigation.can('system:user:role') && row.id !== auth.user?.id"
              :model-value="row.role"
              size="small"
              aria-label="用户角色"
              @change="changeRole(row as User, String($event))"
            >
              <el-option
                v-for="role in roleOptions"
                :key="role.code"
                :label="role.name"
                :value="role.code"
              />
            </el-select>
            <AuStatusBadge
              v-else
              :status="row.role === 'ADMIN' ? 'info' : 'neutral'"
              :label="roleName(row.role)"
            />
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }"
            ><AuStatusBadge
              :status="row.status === 'ENABLED' ? 'success' : 'neutral'"
              :label="row.status === 'ENABLED' ? '已启用' : '已停用'"
          /></template>
        </el-table-column>
        <el-table-column label="创建时间" min-width="145">
          <template #default="{ row }">{{ formatDateTime(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="130" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="navigation.can('system:user:status') && row.id !== auth.user?.id"
              link
              :type="row.status === 'ENABLED' ? 'danger' : 'success'"
              @click="changeStatus(row as User, row.status === 'ENABLED' ? 'DISABLED' : 'ENABLED')"
              >{{ row.status === 'ENABLED' ? '停用' : '启用' }}</el-button
            >
            <el-button
              v-if="navigation.can('system:user:delete') && row.id !== auth.user?.id"
              link
              type="danger"
              @click="removeUser(row as User)"
              >删除</el-button
            >
          </template>
        </el-table-column>
        <template #empty>
          <AuEmptyState
            title="没有找到用户"
            description="调整搜索条件，或创建第一位平台用户。"
            action-label="清空搜索"
            @action="
              query.keyword = '';
              query.page = 1;
              loadUsers();
            "
          />
        </template>
      </el-table>

      <div class="user-pagination">
        <span>共 {{ total }} 位用户</span>
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          layout="prev, pager, next"
          :total="total"
          @current-change="loadUsers"
        />
      </div>
    </section>

    <el-dialog
      v-model="dialogVisible"
      title="创建平台用户"
      width="min(540px, 92vw)"
      destroy-on-close
      @closed="resetForm"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <div class="form-grid">
          <el-form-item label="登录名" prop="username"
            ><el-input v-model="form.username" placeholder="例如 zhangsan"
          /></el-form-item>
          <el-form-item label="显示名称" prop="displayName"
            ><el-input v-model="form.displayName" placeholder="例如 张三"
          /></el-form-item>
        </div>
        <el-form-item label="工作邮箱" prop="email"
          ><el-input v-model="form.email" placeholder="name@company.com"
        /></el-form-item>
        <div class="form-grid">
          <el-form-item label="所属团队" prop="department"
            ><el-input v-model="form.department" placeholder="例如 平台研发部"
          /></el-form-item>
          <el-form-item label="角色" prop="role">
            <el-select v-model="form.role" placeholder="选择角色" style="width: 100%">
              <el-option
                v-for="role in roleOptions"
                :key="role.code"
                :label="role.name"
                :value="role.code"
              />
            </el-select>
          </el-form-item>
        </div>
        <el-form-item label="初始密码" prop="password"
          ><el-input
            v-model="form.password"
            type="password"
            show-password
            autocomplete="new-password"
            placeholder="至少 8 位，仅用于首次登录"
        /></el-form-item>
      </el-form>
      <template #footer
        ><el-button @click="dialogVisible = false">取消</el-button
        ><el-button type="primary" :loading="submitting" @click="submitUser"
          >创建用户</el-button
        ></template
      >
    </el-dialog>
  </div>
</template>
