<script setup>
import { ref, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { errorMessage } from '../services/studentsApi'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const username = ref('')
const password = ref('')
const loginError = ref('')
const loading = ref(false)
const attempts = ref(0)
const locked = ref(false)

const MAX_ATTEMPTS = 3
const LOCK_TIME = 10000

let lockTimer = null

function lockLogin() {
  locked.value = true

  loginError.value =
    'Слишком много неудачных попыток. Повторите через 10 секунд.'

  lockTimer = setTimeout(() => {
    locked.value = false
    attempts.value = 0
    loginError.value = ''
  }, LOCK_TIME)
}

async function onSubmit() {
  if (loading.value || locked.value) return

  loginError.value = ''
  loading.value = true

  try {
    const success = await auth.login(username.value.trim(), password.value)

    if (!success) {
      attempts.value++

      if (attempts.value >= MAX_ATTEMPTS) {
        lockLogin()
      } else {
        loginError.value = 'Неверный логин или пароль'
      }

      return
    }

    attempts.value = 0

    const redirect = route.query.redirect

    await router.replace(
      typeof redirect === 'string' &&
        redirect.startsWith('/') &&
        !redirect.startsWith('//') &&
        redirect !== '/login'
        ? redirect
        : '/students'
    )
  } catch (error) {
    loginError.value = errorMessage(error)
  } finally {
    loading.value = false
  }
}

onUnmounted(() => {
  clearTimeout(lockTimer)
})
</script>

<template>
  <q-page class="flex flex-center">
    <q-card style="width: 340px; max-width: 95%">
      <q-card-section>
        <div class="text-h6">Вход в систему</div>
      </q-card-section>

      <q-form @submit="onSubmit" class="q-gutter-md q-pa-md">
        <q-input
          v-model="username"
          label="Логин"
          outlined
          :rules="[val => !!val.trim() || 'Введите логин']"
          :disable="loading || locked"
        />

        <q-input
          v-model="password"
          label="Пароль"
          type="password"
          outlined
          :rules="[val => !!val || 'Введите пароль']"
          :disable="loading || locked"
        />

        <div v-if="loginError" class="text-negative">
          {{ loginError }}
        </div>

        <q-btn
          :label="locked ? 'Подождите 10 секунд' : 'Войти'"
          type="submit"
          color="primary"
          class="full-width"
          :loading="loading"
          :disable="locked || loading"
        />
      </q-form>
    </q-card>
  </q-page>
</template>
