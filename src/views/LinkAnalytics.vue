<template>
  <div class="analytics-page">
    <router-link to="/" class="back-link">← Back to Dashboard</router-link>

    <p v-if="loading" class="loading-text">Loading analytics...</p>

    <template v-else-if="data">
      <div class="analytics-header">
        <h1>Link Analytics</h1>
        <div class="analytics-meta">
          <code class="short-code">{{ data.url.short_code }}</code>
          <span>→</span>
          <a :href="data.url.original_url" target="_blank" rel="noopener noreferrer" class="dest-url">
            {{ data.url.original_url }}
          </a>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-value">{{ data.totalClicks }}</div>
          <div class="stat-label">Total Clicks</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ data.clicksByDay.length }}</div>
          <div class="stat-label">Active Days</div>
        </div>
        <div class="stat-card">
          <div class="stat-value">{{ formatDate(data.url.created_at) }}</div>
          <div class="stat-label">Created</div>
        </div>
      </div>

      <section v-if="data.clicksByDay.length" class="chart-section">
        <h2>Clicks Over Time</h2>
        <ClickChart :data="data.clicksByDay" />
      </section>

      <section v-if="data.recentClicks.length" class="recent-section">
        <h2>Recent Clicks</h2>
        <table class="clicks-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Referrer</th>
              <th>Browser</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(click, i) in data.recentClicks" :key="i">
              <td>{{ formatDateTime(click.clicked_at) }}</td>
              <td>{{ click.referrer || '—' }}</td>
              <td class="cell-ua">{{ parseUA(click.user_agent) }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <p v-if="!data.totalClicks" class="empty-text">No clicks yet. Share your link to start tracking!</p>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import ClickChart from '../components/ClickChart.vue'

const route = useRoute()
const data = ref(null)
const loading = ref(true)

onMounted(async () => {
  const res = await fetch(`/api/urls/${route.params.id}/analytics`)
  if (res.ok) data.value = await res.json()
  loading.value = false
})

function formatDate(iso) {
  return new Date(iso + 'Z').toLocaleDateString()
}

function formatDateTime(iso) {
  return new Date(iso + 'Z').toLocaleString()
}

function parseUA(ua) {
  if (!ua) return '—'
  if (ua.includes('Firefox')) return 'Firefox'
  if (ua.includes('Edg')) return 'Edge'
  if (ua.includes('Chrome')) return 'Chrome'
  if (ua.includes('Safari')) return 'Safari'
  return 'Other'
}
</script>
