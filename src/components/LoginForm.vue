<script setup>
import { ref } from 'vue'
import http from '../http'

const emit = defineEmits(['login'])
const username = ref('')
const password = ref('')
const error = ref('')

async function submit() {
  error.value = ''
  try {
    const res = await http.post('/login', { username: username.value, password: password.value })
    const { token, role, username: name } = res.data.data
    localStorage.setItem('token', token)
    emit('login', { role, username: name })
  } catch (e) {
    error.value = e.response?.data?.message || e.message || '登录失败'
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-box">
      <div class="logo">🎓</div>
      <h1>学生管理系统</h1>
      <p class="sub">请登录后继续</p>

      <input v-model="username" placeholder="用户名" @keyup.enter="submit" />
      <input v-model="password" type="password" placeholder="密码" @keyup.enter="submit" />
      <button class="primary" @click="submit">登 录</button>

      <p v-if="error" class="error">⚠ {{ error }}</p>
      <p class="hint">
        测试账号：<b>admin</b> / 123456（管理员）<br />
        <b>student</b> / 123456（学生）
      </p>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #4f46e5, #7c3aed, #9333ea);
  padding: 20px;
}
.login-box {
  width: 360px;
  background: #fff;
  border-radius: 16px;
  padding: 40px 32px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
  text-align: center;
}
.logo { font-size: 48px; }
h1 { margin: 12px 0 4px; font-size: 22px; color: #1f2937; }
.sub { margin: 0 0 24px; color: #9ca3af; font-size: 14px; }
input {
  width: 100%;
  padding: 12px 14px;
  margin-bottom: 14px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  font-size: 15px;
  outline: none;
  box-sizing: border-box;
}
input:focus { border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.12); }
button.primary {
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(90deg, #4f46e5, #7c3aed);
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(79, 70, 229, 0.35);
}
button.primary:hover { box-shadow: 0 6px 18px rgba(79, 70, 229, 0.45); }
.error {
  margin: 14px 0 0;
  padding: 10px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 8px;
  color: #dc2626;
  font-size: 14px;
}
.hint {
  margin: 20px 0 0;
  color: #9ca3af;
  font-size: 13px;
  line-height: 1.8;
}
.hint b { color: #6b7280; }
</style>
