<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h1>Your Links</h1>
      <router-link to="/create" class="btn btn-primary">+ New Link</router-link>
    </div>

    <p v-if="loading" class="loading-text">Loading...</p>
    <p v-else-if="!urls.length" class="empty-text">
      No links yet. <router-link to="/create">Create your first one!</router-link>
    </p>

    <div v-else class="links-table-wrapper">
      <table class="links-table">
        <thead>
          <tr>
            <th>Short Link</th>
            <th>Destination</th>
            <th>Clicks</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="link in urls" :key="link.id">
            <td class="cell-code">
              <code>{{ link.short_code }}</code>
              <button class="btn-icon" title="Copy" @click="copy(link.short_code)">
                {{ copiedId === link.id ? '✓' : '📋' }}
              </button>
            </td>
            <td class="cell-url" :title="link.original_url">{{ truncate(link.original_url) }}</td>
            <td class="cell-clicks">{{ link.click_count }}</td>
            <td class="cell-date">{{ formatDate(link.created_at) }}</td>
            <td class="cell-actions">
              <router-link :to="`/analytics/${link.id}`" class="btn btn-small">Analytics</router-link>
              <button class="btn btn-small btn-danger" @click="deleteLink(link.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const urls = ref([])
const loading = ref(true)
const copiedId = ref(null)

onMounted(fetchUrls)

async function fetchUrls() {
  loading.value = true
  const res = await fetch('/api/urls')
  urls.value = await res.json()
  loading.value = false
}

async function deleteLink(id) {
  if (!confirm('Delete this link? All click data will be lost.')) return
  await fetch(`/api/urls/${id}`, { method: 'DELETE' })
  urls.value = urls.value.filter(u => u.id !== id)
}

async function copy(code) {
  const url = `${window.location.origin}/s/${code}`
  await navigator.clipboard.writeText(url)
  const link = urls.value.find(u => u.short_code === code)
  copiedId.value = link?.id ?? null
  setTimeout(() => (copiedId.value = null), 2000)
}

function truncate(str, len = 50) {
  return str.length > len ? str.slice(0, len) + '…' : str
}

function formatDate(iso) {
  return new Date(iso + 'Z').toLocaleDateString()
}
</script>
