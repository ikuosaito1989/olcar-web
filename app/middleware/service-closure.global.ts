export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.client && Date.now() >= Date.parse('2026-12-31T15:00:00Z')) {
    window.location.assign(to.fullPath)
    return abortNavigation()
  }
})
