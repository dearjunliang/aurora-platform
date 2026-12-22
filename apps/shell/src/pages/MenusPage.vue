<script setup lang="ts">
import type { CreateMenuRequest, MenuItem, MenuType } from '@aurora/shared';
import { Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';
import { AuPageHeader, AuStatusBadge } from '@aurora/ui';
import { createMenu, deleteMenu, errorMessage, getMenus, updateMenu } from '@/api/rbac';
import { useNavigationStore } from '@/stores/navigation';

const navigation = useNavigationStore();
const menus = ref<MenuItem[]>([]);
const loading = ref(false);
const dialogVisible = ref(false);
const editing = ref<MenuItem | null>(null);
const formRef = ref<FormInstance>();
const form = reactive<CreateMenuRequest>({
  parentId: null,
  name: '',
  title: '',
  path: '',
  icon: '',
  type: 'MENU',
  permission: '',
  sortOrder: 0,
  visible: true,
  enabled: true,
});
const rules: FormRules = {
  name: [
    { required: true, message: '请输入菜单标识', trigger: 'blur' },
    {
      pattern: /^[a-z][a-z0-9:_-]{1,63}$/,
      message: '小写字母开头，使用小写字母、数字、冒号、下划线或连字符',
      trigger: 'blur',
    },
  ],
  title: [{ required: true, message: '请输入菜单名称', trigger: 'blur' }],
};
const parentOptions = computed(() => {
  const flatten = (items: MenuItem[]): MenuItem[] =>
    items.flatMap((item) => [item, ...flatten(item.children ?? [])]);
  return flatten(menus.value).filter(
    (item) =>
      item.type !== 'BUTTON' &&
      (!form.type || item.type === 'DIRECTORY' || (form.type === 'BUTTON' && item.type === 'MENU')),
  );
});

function typeLabel(type: MenuType): string {
  return type === 'DIRECTORY' ? '目录' : type === 'MENU' ? '页面' : '按钮';
}

function typeStatus(type: MenuType): 'info' | 'success' | 'warning' {
  return type === 'DIRECTORY' ? 'info' : type === 'MENU' ? 'success' : 'warning';
}

async function loadMenus(): Promise<void> {
  loading.value = true;
  try {
    menus.value = await getMenus();
  } catch (error) {
    ElMessage.error(errorMessage(error));
  } finally {
    loading.value = false;
  }
}

function openCreate(): void {
  editing.value = null;
  Object.assign(form, {
    parentId: null,
    name: '',
    title: '',
    path: '',
    icon: 'Document',
    type: 'MENU',
    permission: '',
    sortOrder: 100,
    visible: true,
    enabled: true,
  });
  dialogVisible.value = true;
}

function openEdit(menu: MenuItem): void {
  editing.value = menu;
  Object.assign(form, {
    parentId: menu.parentId,
    name: menu.name,
    title: menu.title,
    path: menu.path,
    icon: menu.icon,
    type: menu.type,
    permission: menu.permission ?? '',
    sortOrder: menu.sortOrder,
    visible: menu.visible,
    enabled: menu.enabled,
  });
  dialogVisible.value = true;
}

async function submitMenu(): Promise<void> {
  if (!formRef.value) return;
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;
  try {
    if (editing.value) {
      await updateMenu(editing.value.id, {
        title: form.title,
        ...(editing.value.builtIn ? {} : { path: form.path ?? '' }),
        icon: form.icon ?? '',
        permission: form.type === 'DIRECTORY' ? null : form.permission || null,
        sortOrder: form.sortOrder ?? 0,
        visible: form.visible,
        enabled: form.enabled,
      });
      ElMessage.success('菜单已更新');
    } else {
      await createMenu({
        parentId: form.parentId ?? null,
        name: form.name,
        title: form.title,
        path: form.type === 'BUTTON' ? '' : (form.path ?? ''),
        icon: form.icon ?? '',
        type: form.type,
        permission: form.permission || undefined,
        sortOrder: form.sortOrder ?? 0,
        visible: form.visible ?? true,
        enabled: form.enabled ?? true,
      });
      ElMessage.success('菜单已创建；请为角色分配该权限并刷新导航缓存');
    }
    dialogVisible.value = false;
    await loadMenus();
    await navigation.load(true);
  } catch (error) {
    ElMessage.error(errorMessage(error));
  }
}

async function removeMenu(menu: MenuItem): Promise<void> {
  try {
    await ElMessageBox.confirm(
      `确认删除菜单“${menu.title}”？有子节点时需先删除子节点。`,
      '删除菜单',
      { type: 'warning' },
    );
  } catch {
    return;
  }
  try {
    await deleteMenu(menu.id);
    ElMessage.success('菜单已删除');
    await loadMenus();
    await navigation.load(true);
  } catch (error) {
    ElMessage.error(errorMessage(error));
  }
}

onMounted(loadMenus);
</script>

<template>
  <div>
    <AuPageHeader
      eyebrow="SYSTEM / MENUS"
      title="菜单管理"
      description="管理目录、页面和按钮级权限节点。内置节点保护关键路由；新增页面需同时在前端注册对应路由。"
    >
      <template #actions
        ><el-button
          v-if="navigation.can('system:menu:create')"
          type="primary"
          :icon="Plus"
          @click="openCreate"
          >新增菜单</el-button
        ></template
      >
    </AuPageHeader>

    <section class="user-panel">
      <el-table
        v-loading="loading"
        :data="menus"
        row-key="id"
        :tree-props="{ children: 'children' }"
        default-expand-all
      >
        <el-table-column label="菜单名称" min-width="220">
          <template #default="{ row }"
            ><strong>{{ row.title }}</strong
            ><small class="menu-name"> {{ row.name }}</small></template
          >
        </el-table-column>
        <el-table-column label="类型" width="90"
          ><template #default="{ row }"
            ><AuStatusBadge :status="typeStatus(row.type)" :label="typeLabel(row.type)" /></template
        ></el-table-column>
        <el-table-column prop="path" label="路由路径" min-width="150" />
        <el-table-column prop="permission" label="权限标识" min-width="190" />
        <el-table-column prop="icon" label="图标" width="110" />
        <el-table-column prop="sortOrder" label="排序" width="70" />
        <el-table-column label="状态" width="130"
          ><template #default="{ row }"
            ><AuStatusBadge
              :status="row.enabled ? 'success' : 'neutral'"
              :label="row.enabled ? '启用' : '停用'"
            /><small v-if="!row.visible" class="menu-hidden"> 隐藏</small></template
          ></el-table-column
        >
        <el-table-column label="来源" width="85"
          ><template #default="{ row }"
            ><span class="menu-built-in">{{ row.builtIn ? '内置' : '自定义' }}</span></template
          ></el-table-column
        >
        <el-table-column label="操作" width="130" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="navigation.can('system:menu:edit')"
              link
              type="primary"
              @click="openEdit(row as MenuItem)"
              >编辑</el-button
            >
            <el-button
              v-if="navigation.can('system:menu:delete') && !row.builtIn"
              link
              type="danger"
              @click="removeMenu(row as MenuItem)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </section>

    <el-dialog
      v-model="dialogVisible"
      :title="editing ? '编辑菜单' : '新增菜单'"
      width="min(620px, 94vw)"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <div class="form-grid">
          <el-form-item label="节点类型" prop="type">
            <el-select v-model="form.type" :disabled="Boolean(editing)" style="width: 100%">
              <el-option label="目录" value="DIRECTORY" /><el-option
                label="页面"
                value="MENU"
              /><el-option label="按钮" value="BUTTON" />
            </el-select>
          </el-form-item>
          <el-form-item label="父级节点" prop="parentId">
            <el-select
              v-model="form.parentId"
              :disabled="Boolean(editing)"
              clearable
              placeholder="顶级节点"
              style="width: 100%"
            >
              <el-option
                v-for="item in parentOptions"
                :key="item.id"
                :label="`${item.title}（${typeLabel(item.type)}）`"
                :value="item.id"
              />
            </el-select>
          </el-form-item>
        </div>
        <div class="form-grid">
          <el-form-item label="菜单标识" prop="name"
            ><el-input
              v-model="form.name"
              :disabled="Boolean(editing)"
              placeholder="例如 reports-daily"
          /></el-form-item>
          <el-form-item label="显示名称" prop="title"
            ><el-input v-model="form.title" placeholder="例如 每日报表"
          /></el-form-item>
        </div>
        <div v-if="form.type !== 'BUTTON'" class="form-grid">
          <el-form-item label="路由路径" prop="path"
            ><el-input
              v-model="form.path"
              :disabled="Boolean(editing?.builtIn)"
              placeholder="例如 /reports/daily"
          /></el-form-item>
          <el-form-item label="图标名称" prop="icon"
            ><el-input v-model="form.icon" placeholder="例如 DataAnalysis"
          /></el-form-item>
        </div>
        <div v-if="form.type !== 'DIRECTORY'" class="form-grid">
          <el-form-item label="按钮/页面权限标识" prop="permission"
            ><el-input v-model="form.permission" placeholder="例如 reports:daily:export"
          /></el-form-item>
          <el-form-item label="排序值" prop="sortOrder"
            ><el-input-number v-model="form.sortOrder" :min="-9999" :max="9999" style="width: 100%"
          /></el-form-item>
        </div>
        <div class="menu-switches">
          <el-switch v-model="form.visible" active-text="导航可见" /><el-switch
            v-model="form.enabled"
            active-text="启用"
          />
        </div>
      </el-form>
      <template #footer
        ><el-button @click="dialogVisible = false">取消</el-button
        ><el-button type="primary" @click="submitMenu">{{
          editing ? '保存' : '创建'
        }}</el-button></template
      >
    </el-dialog>
  </div>
</template>
