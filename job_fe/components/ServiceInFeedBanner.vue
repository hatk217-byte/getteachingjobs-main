<template>
  <div class="service-infeed-banner">
    <div class="infeed-copy">
      <span class="infeed-pill">TEACHER SUPPORT</span>
      <p class="infeed-text">
        Overwhelmed by Vietnam Visa, Apostille, or Work Permit paperwork? Let our specialists handle it end-to-end.
      </p>
    </div>
    <NuxtLink to="/teacher-support" class="infeed-cta">
      <span>Explore Services &rarr;</span>
    </NuxtLink>
  </div>
</template>

<style scoped lang="scss">
.service-infeed-banner {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 20px 24px;
  border-radius: 16px;
  background: linear-gradient(135deg, #eff6ff 0%, #f8fafc 60%, #e0f2fe 100%);
  border: 1px solid #bfdbfe;
  box-shadow: 0 4px 14px -4px rgba(37, 99, 235, 0.12);
  margin: 4px 0;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    padding: 18px;
  }
}

.infeed-copy {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.infeed-pill {
  display: inline-block;
  width: fit-content;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #1d4ed8;
  background: #dbeafe;
  padding: 3px 10px;
  border-radius: 999px;
}

.infeed-text {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #0f274a;
  line-height: 1.45;
}

.infeed-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  padding: 11px 20px;
  border-radius: 10px;
  background: #2563eb;
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  flex-shrink: 0;
  transition: background 0.15s ease, transform 0.15s ease;

  &:hover {
    background: #1d4ed8;
    transform: translateY(-1px);
  }
}
</style>
