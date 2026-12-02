<script setup>
import { ref, onMounted, computed } from 'vue'
import http from '../http'

const props = defineProps(['user'])
const emit = defineEmits(['logout'])

const students = ref([])
const form = ref({ id: null, studentName: '', score: '' })
const error = ref('')

// 是不是管理员：决定要不要显示新增表单、编辑/删除按钮
const isAdmin = computed(() => props.user.role === 'ADMIN')

async function load() {
  try {
    const res = await http.get('/students')
    students.value = res.data.data
  } catch (e) {
    error.value = e.message
  }
}

async function save() {
  error.value = ''
  const payload = { studentName: form.value.studentName, score: Number(form.value.score) }
  try {
    if (form.value.id) {
      await http.put(`/students/${form.value.id}`, payload)
    } else {
      await http.post('/students', payload)
    }
    reset()
    await load()
  } catch (e) {
    error.value = e.response?.data?.message || e.message || '操作失败'
  }
}

function edit(s) {
  form.value = { id: s.id, studentName: s.studentName, score: s.score }
}

async function del(s) {
  error.value = ''
  if (!confirm(`确定删除「${s.studentName}」吗？`)) return
  try {
    await http.delete(`/students/${s.id}`)
    await load()
  } catch (e) {
    error.value = e.response?.data?.message || e.message || '删除失败'
  }
}

function scoreClass(score) {
  if (score >= 90) return 'good'
  if (score >= 60) return 'mid'
  return 'bad'
}

function reset() {
  form.value = { id: null, studentName: '', score: '' }
  error.value = ''
}

onMounted(load)
</script>

<template>
  <div class="app">
    <header class="topbar">
      <div class="topbar-inner">
        <div class="brand">
          <h1>🎓 学生管理</h1>
          <p>Student Management</p>
        </div>
        <div class="right">
          <div class="stat">
            <span class="stat-num">{{ students.length }}</span>
            <span class="stat-label">名学生</span>
          </div>
          <div class="user-box">
            <span class="role" :class="isAdmin ? 'admin' : 'stu'">{{ isAdmin ? '管理员' : '学生' }}</span>
            <span class="uname">{{ user.username }}</span>
            <button class="logout" @click="emit('logout')">退出</button>
          </div>
        </div>
      </div>
    </header>

    <main class="content">
      <section v-if="isAdmin" class="card form-card">
        <h2>{{ form.id ? '✏️ 编辑学生' : '➕ 新增学生' }}</h2>
        <div class="form-row">
          <input v-model="form.studentName" placeholder="请输入姓名" />
          <input v-model="form.score" type="number" step="0.5" placeholder="请输入分数" />
          <button class="primary" @click="save">{{ form.id ? '保存修改' : '新增' }}</button>
          <button v-if="form.id" class="ghost" @click="reset">取消</button>
        </div>
      </section>

      <p v-if="error" class="error">⚠ {{ error }}</p>

      <section class="card table-card">
        <table>
          <thead>
            <tr>
              <th class="col-id">ID</th>
              <th>姓名</th>
              <th>分数</th>
              <th v-if="isAdmin" class="ops">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="s in students" :key="s.id">
              <td class="col-id muted">{{ s.id }}</td>
              <td class="name">{{ s.studentName }}</td>
              <td><span class="score" :class="scoreClass(s.score)">{{ s.score }}</span></td>
              <td v-if="isAdmin" class="ops">
                <button class="btn-edit" @click="edit(s)">编辑</button>
                <button class="btn-del" @click="del(s)">删除</button>
              </td>
            </tr>
            <tr v-if="students.length === 0">
              <td :colspan="isAdmin ? 4 : 3" class="empty">📭 暂无数据</td>
            </tr>
          </tbody>
        </table>
      </section>
    </main>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  color: #1f2937;
}

.topbar {
  background: linear-gradient(120deg, #4f46e5, #7c3aed, #9333ea);
  color: #fff;
  padding: 24px 0;
  box-shadow: 0 4px 20px rgba(79, 70, 229, 0.25);
}
.topbar-inner {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}
.brand h1 { margin: 0; font-size: 26px; font-weight: 700; }
.brand p { margin: 4px 0 0; font-size: 13px; opacity: 0.8; }
.right { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }

.stat {
  display: flex;
  align-items: baseline;
  gap: 8px;
  background: rgba(255, 255, 255, 0.15);
  padding: 10px 18px;
  border-radius: 12px;
}
.stat-num { font-size: 26px; font-weight: 700; }
.stat-label { font-size: 14px; opacity: 0.9; }

.user-box {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(255, 255, 255, 0.15);
  padding: 8px 12px 8px 16px;
  border-radius: 12px;
}
.role {
  font-size: 12px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
}
.role.admin { background: #fef3c7; color: #92400e; }
.role.stu { background: #d1fae5; color: #065f46; }
.uname { font-size: 14px; font-weight: 500; }
.logout {
  border: none;
  background: rgba(255, 255, 255, 0.25);
  color: #fff;
  padding: 7px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
}
.logout:hover { background: rgba(255, 255, 255, 0.35); }

.content {
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 28px 32px 48px;
  flex: 1;
}

.card {
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06), 0 8px 24px rgba(0, 0, 0, 0.05);
  padding: 22px;
  margin-bottom: 22px;
}
.form-card h2 { margin: 0 0 16px; font-size: 16px; }
.form-row { display: flex; gap: 12px; flex-wrap: wrap; }
input {
  flex: 1 1 220px;
  padding: 12px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  font-size: 15px;
  outline: none;
}
input:focus { border-color: #4f46e5; box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.12); }

button { transition: transform 0.1s, box-shadow 0.15s, opacity 0.15s; }
button:active { transform: translateY(1px); }
button.primary {
  padding: 12px 22px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 15px;
  font-weight: 500;
  background: linear-gradient(90deg, #4f46e5, #7c3aed);
  color: #fff;
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
}
button.primary:hover { box-shadow: 0 6px 16px rgba(79, 70, 229, 0.4); }
button.ghost {
  padding: 12px 22px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  cursor: pointer;
  font-size: 15px;
  font-weight: 500;
  background: transparent;
  color: #6b7280;
}
button.ghost:hover { background: #f9fafb; }

.error {
  margin: 0 0 16px;
  padding: 11px 16px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 10px;
  color: #dc2626;
  font-size: 14px;
}

.table-card { padding: 8px 0 4px; }
table { width: 100%; border-collapse: collapse; }
th, td {
  padding: 16px 22px;
  text-align: left;
  font-size: 15px;
  border-bottom: 1px solid #f3f4f6;
}
th {
  color: #9ca3af;
  font-weight: 600;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: #fafafa;
}
tbody tr { transition: background 0.12s; }
tbody tr:hover { background: #f8f7ff; }
tbody tr:last-child td { border-bottom: none; }

.col-id { width: 80px; }
.muted { color: #9ca3af; }
.name { font-weight: 500; }
.score {
  display: inline-block;
  min-width: 48px;
  text-align: center;
  padding: 4px 12px;
  border-radius: 999px;
  font-weight: 600;
  font-size: 14px;
}
.score.good { background: #dcfce7; color: #15803d; }
.score.mid  { background: #dbeafe; color: #1d4ed8; }
.score.bad  { background: #fee2e2; color: #b91c1c; }

.ops { text-align: right; white-space: nowrap; }
.ops button { padding: 7px 14px; font-size: 14px; margin-left: 8px; border: none; border-radius: 8px; cursor: pointer; }
.btn-edit { background: #eef2ff; color: #4f46e5; }
.btn-edit:hover { background: #e0e7ff; }
.btn-del { background: #fef2f2; color: #dc2626; }
.btn-del:hover { background: #fee2e2; }

.empty { text-align: center; color: #9ca3af; padding: 40px; font-size: 14px; }

@media (max-width: 640px) {
  .topbar-inner { padding: 0 20px; }
  .content { padding: 20px 16px 40px; }
  .form-row input { flex: 1 1 100%; }
  th, td { padding: 12px 14px; }
}
</style>
