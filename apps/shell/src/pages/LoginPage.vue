<script setup lang="ts">
import { Lock, User } from '@element-plus/icons-vue';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { LoginRequest } from '@aurora/shared';
import { errorMessage } from '@/api/http';
import { useAuthStore } from '@/stores/auth';
import { useNavigationStore } from '@/stores/navigation';

const router = useRouter();
const route = useRoute();
const auth = useAuthStore();
const navigation = useNavigationStore();
const formRef = ref<FormInstance>();
const form = reactive<LoginRequest>({ username: 'admin', password: '' });
const rules: FormRules<LoginRequest> = {
  username: [{ required: true, message: '请输入登录名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

function fillDemoAccount(): void {
  form.username = 'admin';
  form.password = 'Aurora@2026';
  formRef.value?.clearValidate();
}

async function submit(): Promise<void> {
  if (!formRef.value) return;
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;
  try {
    await auth.login(form);
    const redirect =
      typeof route.query.redirect === 'string'
        ? route.query.redirect
        : navigation.firstAccessiblePath;
    const wanted = redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/';
    await navigation.load(true);
    const target = navigation.canAccessPath(wanted) ? wanted : navigation.firstAccessiblePath;
    await router.replace(target);
    ElMessage.success('登录成功');
  } catch (error) {
    ElMessage.error(errorMessage(error));
  }
}
</script>

<template>
  <main class="login-page">
    <section class="login-card">
      <div class="login-brand">
        <span class="login-brand__mark" aria-hidden="true">A</span>
        <div><strong>Aurora</strong><small>ENGINEERING OS</small></div>
      </div>
      <p class="login-card__eyebrow">ACCESS CONTROL</p>
      <h1>登录 Aurora 工作台</h1>
      <p class="login-card__intro">
        统一身份认证入口。登录后可访问主应用菜单、角色权限与核心业务子应用，会话保存在 HttpOnly
        Cookie 中。
      </p>
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        @submit.prevent="submit"
      >
        <el-form-item label="登录名" prop="username">
          <el-input
            v-model="form.username"
            :prefix-icon="User"
            autocomplete="username"
            placeholder="请输入登录名"
          />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            :prefix-icon="Lock"
            type="password"
            show-password
            autocomplete="current-password"
            placeholder="请输入密码"
          />
        </el-form-item>
        <el-button
          class="login-card__submit"
          type="primary"
          native-type="submit"
          :loading="auth.busy"
          >登录</el-button
        >
      </el-form>
      <div class="login-card__demo">
        <div><strong>本地演示账号</strong><span>admin / Aurora@2026</span></div>
        <el-button link type="primary" @click="fillDemoAccount">填入演示账号</el-button>
      </div>
      <p class="login-card__foot">登录后可查看个人信息、系统通知并按角色进入业务模块。</p>
    </section>
  </main>
</template>
