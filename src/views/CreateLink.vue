<template>
  <div class="create-page">
    <h1>Create Short Link</h1>

    <form class="create-form" @submit.prevent="createLink">
      <div class="form-group">
        <label for="url">Destination URL</label>
        <input
          id="url"
          v-model="url"
          type="url"
          placeholder="https://example.com/very-long-url"
          required
        />
      </div>
      <div class="form-group">
        <label for="customCode">Custom code <span class="optional">(optional)</span></label>
        <div class="code-input-wrapper">
          <span class="code-prefix">{{ baseUrl }}/s/</span>
          <input
            id="customCode"
            v-model="customCode"
            type="text"
            placeholder="my-link"
            pattern="[a-zA-Z0-9_-]{3,20}"
          />
        </div>
      </div>
      <button type="submit" class="btn btn-primary" :disabled="loading">
        {{ loading ? 'Creating...' : 'Shorten URL' }}
      </button>
      <p v-if="error" class="error-msg">{{ error }}</p>
    </form>

    <div v-if="result" class="result-card">
      <h2>Link created!</h2>
      <div class="short-url-display">
        <code>{{ shortUrl }}</code>
        <button class="btn btn-small" @click="copyUrl">{{ copied ? '✓ Copied' : 'Copy' }}</button>
      </div>
      <p class="result-original">→ {{ result.original_url }}</p>
      <router-link :to="`/analytics/${result.id}`" class="btn btn-outline">View Analytics</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const url = ref('')
const customCode = ref('')
const loading = ref(false)
const error = ref('')
const result = ref(null)
const copied = ref(false)

const baseUrl = computed(() => window.location.origin)
const shortUrl = computed(() =>
  result.value ? `${baseUrl.value}/s/${result.value.short_code}` : ''
)

async function createLink() {
  loading.value = true
  error.value = ''
  result.value = null

  try {
    const res = await fetch('/api/urls', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: url.value,
        customCode: customCode.value || undefined
      })
    })

    const data = await res.json()
    if (!res.ok) throw new Error(data.error)

    result.value = data
    url.value = ''
    customCode.value = ''
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

async function copyUrl() {
  await navigator.clipboard.writeText(shortUrl.value)
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}
</script>
