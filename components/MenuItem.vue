<template>
  <view class="menu-item" :class="{ active: isActive }" @click="handleClick">
    <view class="menu-icon">
      <text>{{ icon }}</text>
    </view>
    <view class="menu-text">
      <text>{{ title }}</text>
    </view>
    <view v-if="badge" class="menu-badge">
      <text>{{ badge }}</text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'MenuItem',
  props: {
    title: {
      type: String,
      default: '菜单项'
    },
    icon: {
      type: String,
      default: '📁'
    },
    badge: {
      type: [String, Number],
      default: ''
    },
    isActive: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    handleClick() {
      this.$emit('click')
    }
  }
}
</script>

<style scoped>
.menu-item {
  display: flex;
  align-items: center;
  padding: 20rpx 30rpx;
  cursor: pointer;
  transition: all 0.3s;
  border-left: 4rpx solid transparent;
}

.menu-item:hover {
  background-color: #f5f7fa;
}

.menu-item.active {
  background-color: #e8f4ff;
  border-left-color: #007aff;
  color: #007aff;
}

.menu-icon {
  width: 40rpx;
  height: 40rpx;
  margin-right: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
}

.menu-text {
  flex: 1;
  font-size: 24rpx;
  color: inherit;
}

.menu-badge {
  background: #ff4d4f;
  color: white;
  font-size: 20rpx;
  padding: 4rpx 8rpx;
  border-radius: 20rpx;
  min-width: 30rpx;
  text-align: center;
}
</style>