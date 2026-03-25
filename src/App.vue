<template>
  <div class="app">
    <nav class="navbar">
      <router-link to="/" class="logo">✂️ Snip</router-link>
      <div class="nav-links">
        <router-link to="/">Dashboard</router-link>
        <router-link to="/create">New Link</router-link>
      </div>
    </nav>
    <main class="container">
      <router-view />
    </main>
  </div>
</template>
