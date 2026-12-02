<script setup>
import { ref } from 'vue'
import LoginForm from './components/LoginForm.vue'
import StudentManage from './components/StudentManage.vue'

// 当前登录用户，从 localStorage 恢复（刷新页面不丢登录状态）
const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))

function onLogin(u) {
  user.value = u
  localStorage.setItem('user', JSON.stringify(u))
}

function onLogout() {
  user.value = null
  localStorage.removeItem('user')
  localStorage.removeItem('token')
}
</script>

<template>
  <LoginForm v-if="!user" @login="onLogin" />
  <StudentManage v-else :user="user" @logout="onLogout" />
</template>
