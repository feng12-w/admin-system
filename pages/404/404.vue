<template>
  <view class="not-found">
    <text class="title">404</text>
    <text class="subtitle">页面未找到</text>
    <button class="back-btn" @click="goBack">返回首页</button>
  </view>
</template>

<script setup>
import { onMounted } from 'vue'

const goBack = () => {
  uni.navigateBack()
}
</script>

<style scoped>
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background-color: #f5f5f5;
}

.title {
  font-size: 60px;
  font-weight: bold;
  color: #333;
}

.subtitle {
  font-size: 18px;
  color: #666;
  margin: 10px 0 30px;
}

.back-btn {
  padding: 10px 20px;
  background-color: #007aff;
  color: white;
  border-radius: 5px;
}
</style>