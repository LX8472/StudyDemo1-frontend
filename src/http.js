import axios from 'axios'

// 统一的 axios 实例
const http = axios.create({
  baseURL: 'http://localhost:8080',
})

// 请求拦截器：每次请求自动带上 token
http.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = token
  }
  return config
})

// 响应拦截器：后端无论成功失败 HTTP 都是 200，真正状态在 body 的 code 里
http.interceptors.response.use(
  (res) => {
    if (res.data.code !== 200) {
      // token 失效（401）且不是登录接口 -> 清掉登录信息，自动跳回登录页
      if (res.data.code === 401 && !res.config.url.includes('/login')) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        window.location.reload()
      }
      return Promise.reject(new Error(res.data.message))
    }
    return res
  },
  (err) => Promise.reject(err)
)

export default http
