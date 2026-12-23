import { computed } from 'vue'
import { defineStore } from 'pinia'
import { useLocalStorage } from '../composables/useLocalStorage'
import { findUser } from '../services/authApi'

export const useAuthStore = defineStore('auth', () => {
  const user = useLocalStorage('auth-user', null)

  const isAuthenticated = computed(() => user.value !== null)

  async function login(username, password) {
    const found = await findUser(username, password)

    if (!found) return false

    user.value = {
      id: found.id,
      username: found.username,
      name: found.name
    }

    return true
  }

  function logout() {
    user.value = null
  }

  return {
    user,
    isAuthenticated,
    login,
    logout
  }
})
