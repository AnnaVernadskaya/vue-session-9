<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useStudentsStore } from '../stores/students'
import { PASS_GRADE } from '../constants'

const route = useRoute()
const store = useStudentsStore()

const studentId = computed(() => Number(route.params.id))

const student = computed(
  () => store.students.find(s => s.id === studentId.value) || null
)

function enrollmentLabel(status) {
  return {
    active: 'Активен',
    leave: 'Академический отпуск',
    expelled: 'Отчислен'
  }[status]
}

function enrollmentColor(status) {
  return {
    active: 'positive',
    leave: 'warning',
    expelled: 'negative'
  }[status]
}
</script>

<template>
  <q-page padding>
    <q-btn
      flat
      icon="arrow_back"
      label="Назад к списку"
      :to="{ name: 'students' }"
      class="q-mb-md"
    />

    <q-spinner v-if="store.loading" color="primary" size="40px" />

    <div v-else-if="!store.loaded"> Данные ещё не загружены. </div>

    <q-card v-else-if="student" flat bordered>
      <q-card-section>
        <div class="text-h5">{{ student.name }}</div>

        <p>ID: {{ student.id }}</p>
        <p>Оценка: {{ student.grade }}</p>

        <p>Группа: {{ student.group }}</p>
        <p>Дата поступления: {{ student.enrollmentDate }}</p>

        <q-badge :color="student.grade >= PASS_GRADE ? 'positive' : 'negative'">
          {{ student.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал' }}
        </q-badge>

        <div class="q-mt-md">
          Статус обучения:
          <q-badge :color="enrollmentColor(student.status)">
            {{ enrollmentLabel(student.status) }}
          </q-badge>
        </div>

        <div v-if="student.status === 'expelled'" class="text-negative q-mt-sm">
          Причина отчисления: {{ student.expelledReason }}
        </div>

        <div v-if="student.status === 'leave'" class="q-mt-sm">
          Дата окончания академического отпуска:
          {{ student.leaveEndDate }}
        </div>

        <div class="q-mt-md">
          <q-btn
            color="primary"
            label="Повысить оценку на 5"
            @click="store.increaseGrade(student.id)"
            :disable="store.busy"
          />
        </div>
      </q-card-section>
    </q-card>

    <q-banner v-else class="bg-negative text-white">
      Студент с ID {{ route.params.id }} не найден.
    </q-banner>
  </q-page>
</template>
