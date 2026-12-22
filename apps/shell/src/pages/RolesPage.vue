<script setup lang="ts">
import type { CreateRoleRequest, MenuItem, Role } from '@aurora/shared';
import { Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import { computed, nextTick, onMounted, reactive, ref } from 'vue';
import { AuPageHeader, AuStatusBadge } from '@aurora/ui';
import { createRole, deleteRole, errorMessage, getMenus, getRoles, updateRole } from '@/api/rbac';
import { useNavigationStore } from '@/stores/navigation';

type TreeInstance = {
  setCheckedKeys: (keys: number[]) => void;
  getCheckedKeys: (leafOnly?: boolean) => number[];
  getHalfCheckedKeys: () => number[];
};

const navigation = useNavigationStore();
const roles = ref<Role[]>([]);
const menus = ref<MenuItem[]>([]);
const selectedId = ref<number | null>(null);
const treeRef = ref<TreeInstance>();
const loading = ref(false);
const dialogVisible = ref(false);
const editingRole = ref<Role | null>(null);
const formRef = ref<FormInstance>();
const form = reactive<CreateRoleRequest & { description: string }>({
  code: '',
  name: '',
  description: '',
  menuIds: [],
});
const rules: FormRules = {
  code: [
    { required: true, message: '请输入角色编码', trigger: 'blur' },
    {
      pattern: /^[A-Z][A-Z0-9_]{1,15}$/,
      message: '2–16 位大写字母、数字或下划线',
      trigger: 'blur',
    },
  ],
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
};
const selectedRole = computed(
  () => roles.value.find((role) => role.id === selectedId.value) ?? null,
);
const isAdminRole = computed(() => selectedRole.value?.code === 'ADMIN');
const canEditPermissions = computed(() =>
  Boolean(selectedRole.value && !isAdminRole.value && navigation.can('system:role:permission')),
);

function typeLabel(type: MenuItem['type']): string {
  return type === 'DIRECTORY' ? '目录' : type === 'MENU' ? '页面' : '按钮';
}

async function selectRole(role: Role): Promise<void> {
  selectedId.value = role.id;
  await nextTick();
  treeRef.value?.setCheckedKeys(role.menuIds);
}

async function loadAll(): Promise<void> {
  loading.value = true;
  try {
    const [roleList, menuTree] = await Promise.all([getRoles(), getMenus()]);
    roles.value = roleList;
    menus.value = menuTree;
    const current = roleList.find((role) => role.id === selectedId.value) ?? roleList[0];
    if (current) await selectRole(current);
  } catch (error) {
    ElMessage.error(errorMessage(error));
  } finally {
    loading.value = false;
  }
}

function openCreate(): void {
  editingRole.value = null;
  Object.assign(form, { code: '', name: '', description: '', menuIds: [] });
  dialogVisible.value = true;
}

function openEdit(role: Role): void {
  editingRole.value = role;
  Object.assign(form, {
    code: role.code,
    name: role.name,
    description: role.description,
    menuIds: role.menuIds,
  });
  dialogVisible.value = true;
}

async function submitRole(): Promise<void> {
  if (!formRef.value) return;
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;
  try {
    if (editingRole.value) {
      await updateRole(editingRole.value.id, { name: form.name, description: form.description });
      ElMessage.success('角色信息已更新');
    } else {
      const created = await createRole({
        code: form.code,
        name: form.name,
        description: form.description,
        menuIds: [],
      });
      selectedId.value = created.id;
      ElMessage.success('角色已创建，可在右侧配置权限');
    }
    dialogVisible.value = false;
    await loadAll();
    if (selectedId.value) {
      const current = roles.value.find((role) => role.id === selectedId.value);
      if (current) await selectRole(current);
    }
  } catch (error) {
    ElMessage.error(errorMessage(error));
  }
}

async function savePermissions(): Promise<void> {
  if (!selectedRole.value || !treeRef.value) return;
  const checked = [...treeRef.value.getCheckedKeys(false), ...treeRef.value.getHalfCheckedKeys()];
  try {
    await updateRole(selectedRole.value.id, { menuIds: [...new Set(checked)] });
    ElMessage.success('角色权限已保存');
    await loadAll();
  } catch (error) {
    ElMessage.error(errorMessage(error));
  }
}

async function removeRole(role: Role): Promise<void> {
  try {
    await ElMessageBox.confirm(
      `确认删除角色“${role.name}”？仍有用户使用时后端会拒绝删除。`,
      '删除角色',
      { type: 'warning' },
    );
  } catch {
    return;
  }
  try {
    await deleteRole(role.id);
    ElMessage.success('角色已删除');
    if (selectedId.value === role.id) selectedId.value = null;
    await loadAll();
  } catch (error) {
    ElMessage.error(errorMessage(error));
  }
}

onMounted(loadAll);
</script>

<template>
  <div>
    <AuPageHeader
      eyebrow="SYSTEM / ROLES"
      title="角色权限"
      description="角色权限精确到目录、页面和按钮。目录或页面下未完全勾选时，保存会自动包含必要的父级目录。"
    >
      <template #actions>
        <el-button
          v-if="navigation.can('system:role:create')"
          type="primary"
          :icon="Plus"
          @click="openCreate"
          >新增角色</el-button
        >
      </template>
    </AuPageHeader>

    <section v-loading="loading" class="role-layout">
      <aside class="role-list">
        <header>
          <strong>角色列表</strong><span>{{ roles.length }} 个</span>
        </header>
        <button
          v-for="role in roles"
          :key="role.id"
          type="button"
          class="role-list__item"
          :class="{ 'is-active': role.id === selectedId }"
          @click="selectRole(role)"
        >
          <div>
            <strong>{{ role.name }}</strong><code>{{ role.code }}</code>
          </div>
          <AuStatusBadge
            :status="role.builtIn ? 'info' : 'neutral'"
            :label="role.builtIn ? '内置' : '自定义'"
          />
        </button>
      </aside>

      <article v-if="selectedRole" class="permission-panel">
        <header class="permission-panel__head">
          <div>
            <span>ROLE / {{ selectedRole.code }}</span>
            <h2>{{ selectedRole.name }}</h2>
            <p>{{ selectedRole.description || '暂无角色说明' }}</p>
          </div>
          <div class="permission-panel__actions">
            <el-button
              v-if="navigation.can('system:role:edit') && !isAdminRole"
              @click="openEdit(selectedRole)"
              >编辑信息</el-button
            >
            <el-button
              v-if="navigation.can('system:role:delete') && !selectedRole.builtIn"
              type="danger"
              plain
              @click="removeRole(selectedRole)"
              >删除角色</el-button
            >
            <el-button v-if="canEditPermissions" type="primary" @click="savePermissions"
              >保存权限</el-button
            >
          </div>
        </header>
        <el-alert
          v-if="isAdminRole"
          title="ADMIN 固定拥有全部菜单与按钮权限，不可修改。"
          type="info"
          :closable="false"
          show-icon
        />
        <el-tree
          ref="treeRef"
          :data="menus"
          node-key="id"
          show-checkbox
          default-expand-all
          :props="{ label: 'title', children: 'children' }"
          :disabled="!canEditPermissions"
          class="permission-tree"
        >
          <template #default="{ data }">
            <span class="permission-node"
              ><span>{{ data.title }}</span
              ><code
                >{{ typeLabel(data.type)
                }}{{ data.permission ? ` · ${data.permission}` : '' }}</code
              ></span
            >
          </template>
        </el-tree>
      </article>
      <article v-else class="permission-panel permission-panel--empty">
        <p>请选择左侧角色查看权限。</p>
      </article>
    </section>

    <el-dialog
      v-model="dialogVisible"
      :title="editingRole ? '编辑角色信息' : '新增角色'"
      width="min(500px, 92vw)"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="角色编码" prop="code"
          ><el-input
            v-model="form.code"
            :disabled="Boolean(editingRole)"
            placeholder="例如 OPS_ADMIN，创建后不可修改"
        /></el-form-item>
        <el-form-item label="角色名称" prop="name"
          ><el-input v-model="form.name" placeholder="请输入角色名称"
        /></el-form-item>
        <el-form-item label="角色说明"
          ><el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="描述该角色的职责范围"
        /></el-form-item>
      </el-form>
      <template #footer
        ><el-button @click="dialogVisible = false">取消</el-button
        ><el-button type="primary" @click="submitRole">{{
          editingRole ? '保存' : '创建'
        }}</el-button></template
      >
    </el-dialog>
  </div>
</template>
