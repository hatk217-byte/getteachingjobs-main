<template>
  <div>
    <div class="sticky-top-shell">
      <ServiceAnnouncementBar />
      <AppHeader />
    </div>
    <div>
      <slot />
    </div>
    <AppFooter />
    <ServiceSlideInPromo />
    <!-- <app-tab-bar /> -->
  </div>
</template>

<script setup lang="ts">
defineComponent({
  name: 'DefaultLayout',
})
</script>

<style scoped>
.sticky-top-shell {
  position: sticky;
  top: 0;
  z-index: 60;
}
</style>
