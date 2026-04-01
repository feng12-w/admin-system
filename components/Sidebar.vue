<template>
  <view class="sidebar">
    <view class="sidebar-header">
      <text class="logo">后台管理系统</text>
    </view>
    
    <view class="sidebar-menu">
      <menu-item
        v-for="item in menus"
        :key="item.id"
        :title="item.title"
        :icon="item.icon"
        :badge="item.badge"
        :is-active="activeMenu === item.id"
        @click="selectMenu(item)"
      />
    </view>
    
    <view class="sidebar-footer">
      <view class="user-info">
        <image :src="user.avatar || '/static/avatar-default.png'" class="avatar" />
        <view class="user-detail">
          <text class="username">{{ user.username }}</text>
          <text class="role">{{ user.role }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import MenuItem from './MenuItem.vue'

export default {
  name: 'Sidebar',
  components: {
    MenuItem
  },
  props: {
    menus: {
      type: Array,
      default: () => [
        { id: 1, title: '仪表盘', icon: '📊', path: '/pages/index/index' },
        { id: 2, title: '用户管理', icon: '👥', path: '/pages/user/list' },
        { id: 3, title: '角色管理', icon: '🛡️', path: '/pages/role/list' },
        { id: 4, title: '菜单管理', icon: '📁', path: '/pages/menu/list' }
      ]
    },
    user: {
      type: Object,
      default: () => ({
        username: '冯秀清',
        role: '管理员',
        avatar: ''
      })
    },
    activeMenu: {
      type: [String, Number],
      default: 1
    }
  },
  methods: {
    selectMenu(menu) {
      this.$emit('select', menu)
    }
  }
}
</script>

<style scoped>
.sidebar {
  width: 240rpx;
  height: 100vh;
  background: #fff;
  border-right: 1rpx solid #e8e8e8;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  padding: 40rpx 30rpx 30rpx;
  border-bottom: 1rpx solid #e8e8e8;
}

.logo {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
}

.sidebar-menu {
  flex: 1;
  padding: 20rpx 0;
  overflow-y: auto;
}

.sidebar-footer {
  padding: 20rpx;
  border-top: 1rpx solid #e8e8e8;
}

.user-info {
  display: flex;
  align-items: center;
}

.avatar {
  width: 60rpx;
  height: 60rpx;
  border-radius: 50%;
  margin-right: 15rpx;
  background: #f0f0f0;
}

.user-detail {
  display: flex;
  flex-direction: column;
}

.username {
  font-size: 24rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 4rpx;
}

.role {
  font-size: 20rpx;
  color: #666;
}
</style>