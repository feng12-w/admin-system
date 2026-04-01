<template>
  <view class="container">
    <!-- 顶部导航 -->
    <view class="header">
      <view class="header-left">
        <text class="welcome">欢迎使用后台管理系统</text>
      </view>
      <view class="header-right">
        <view class="user-info" @click="showUserMenu = !showUserMenu">
          <image src="/static/avatar.png" class="avatar" mode="aspectFit"></image>
          <view class="user-detail">
            <text class="name">{{ userInfo.username }}</text>
            <text class="id">{{ userInfo.studentNo }}</text>
          </view>
          <text class="icon">▼</text>
        </view>
        
        <!-- 用户菜单 -->
        <view v-if="showUserMenu" class="user-menu">
          <view class="menu-item" @click="goToUserCenter">
            <text class="menu-icon">👤</text>
            <text>个人中心</text>
          </view>
          <view class="menu-item" @click="logout">
            <text class="menu-icon">🚪</text>
            <text>退出登录</text>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 侧边栏 + 主内容 -->
    <view class="main-content">
      <!-- 侧边菜单 -->
      <view class="sidebar">
        <view 
          v-for="menu in menus" 
          :key="menu.id"
          class="menu-item"
          :class="{ active: activeMenu === menu.path }"
          @click="switchMenu(menu)"
        >
          <text class="menu-icon">{{ menu.icon }}</text>
          <text class="menu-text">{{ menu.menuName }}</text>
        </view>
      </view>
      
      <!-- 主内容区 -->
      <view class="content">
        <view class="content-header">
          <text class="page-title">{{ pageTitle }}</text>
        </view>
        
        <view class="dashboard">
          <view class="stats-card">
            <view class="stat-item">
              <text class="stat-number">{{ stats.userCount }}</text>
              <text class="stat-label">用户总数</text>
            </view>
            <view class="stat-item">
              <text class="stat-number">{{ stats.roleCount }}</text>
              <text class="stat-label">角色数量</text>
            </view>
            <view class="stat-item">
              <text class="stat-number">{{ stats.menuCount }}</text>
              <text class="stat-label">菜单数量</text>
            </view>
            <view class="stat-item">
              <text class="stat-number">{{ stats.loginCount }}</text>
              <text class="stat-label">今日登录</text>
            </view>
          </view>
          
          <view class="welcome-card">
            <text class="welcome-title">👋 欢迎回来，{{ userInfo.username }}</text>
            <text class="welcome-subtitle">今天天气不错，工作顺利！</text>
            <view class="info-grid">
              <view class="info-item">
                <text class="info-label">学号：</text>
                <text class="info-value">{{ userInfo.studentNo }}</text>
              </view>
              <view class="info-item">
                <text class="info-label">角色：</text>
                <text class="info-value">{{ userInfo.roleName }}</text>
              </view>
              <view class="info-item">
                <text class="info-label">登录时间：</text>
                <text class="info-value">{{ currentTime }}</text>
              </view>
              <view class="info-item">
                <text class="info-label">上次登录：</text>
                <text class="info-value">{{ lastLoginTime }}</text>
              </view>
            </view>
          </view>
          
          <view class="quick-actions">
            <text class="section-title">快捷操作</text>
            <view class="action-grid">
              <view class="action-item" @click="goToUserList">
                <text class="action-icon">👥</text>
                <text class="action-text">用户管理</text>
              </view>
              <view class="action-item" @click="goToRoleList">
                <text class="action-icon">🛡️</text>
                <text class="action-text">角色管理</text>
              </view>
              <view class="action-item" @click="goToMenuList">
                <text class="action-icon">📁</text>
                <text class="action-text">菜单管理</text>
              </view>
              <view class="action-item" @click="goToSetting">
                <text class="action-icon">⚙️</text>
                <text class="action-text">系统设置</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import storage from '@/utils/storage.js';

export default {
  data() {
    return {
      showUserMenu: false,
      activeMenu: '/dashboard',
      pageTitle: '仪表盘',
      currentTime: '',
      lastLoginTime: '',
      userInfo: {
        studentNo: '23136501247',
        username: '冯秀清',
        roleName: '管理员'
      },
      stats: {
        userCount: 0,
        roleCount: 0,
        menuCount: 0,
        loginCount: 0
      },
      menus: [
        { id: 1, menuName: '仪表盘', icon: '📊', path: '/dashboard' },
        { id: 2, menuName: '用户管理', icon: '👥', path: '/user' },
        { id: 3, menuName: '角色管理', icon: '🛡️', path: '/role' },
        { id: 4, menuName: '菜单管理', icon: '📁', path: '/menu' },
        { id: 5, menuName: '系统设置', icon: '⚙️', path: '/setting' }
      ]
    };
  },
  onLoad() {
    this.loadUserInfo();
    this.loadStats();
    this.updateTime();
    this.loadLastLoginTime();
  },
  methods: {
    loadUserInfo() {
      const userInfo = storage.getUserInfo();
      if (userInfo) {
        this.userInfo = {
          ...this.userInfo,
          ...userInfo
        };
        
        // 根据角色ID获取角色名称
        const roles = [
          { id: 1, roleName: '管理员' },
          { id: 2, roleName: '普通用户' }
        ];
        const role = roles.find(r => r.id === userInfo.roleId);
        if (role) {
          this.userInfo.roleName = role.roleName;
        }
      }
    },
    
    loadStats() {
      // 模拟统计数据
      setTimeout(() => {
        this.stats = {
          userCount: 156,
          roleCount: 8,
          menuCount: 24,
          loginCount: 42
        };
      }, 500);
    },
    
    updateTime() {
      const now = new Date();
      this.currentTime = now.toLocaleString('zh-CN');
      
      // 每秒更新时间
      setTimeout(() => {
        this.updateTime();
      }, 1000);
    },
    
    loadLastLoginTime() {
      const lastLogin = storage.get('lastLoginTime');
      if (lastLogin) {
        this.lastLoginTime = lastLogin;
      } else {
        this.lastLoginTime = '2024-01-01 10:00:00';
      }
      // 更新本次登录时间
      storage.set('lastLoginTime', new Date().toLocaleString('zh-CN'));
    },
    
    switchMenu(menu) {
      this.activeMenu = menu.path;
      this.pageTitle = menu.menuName;
      
      // 根据菜单路径跳转
      switch(menu.path) {
        case '/user':
          uni.navigateTo({ url: '/pages/user/list' });
          break;
        case '/role':
          uni.navigateTo({ url: '/pages/role/list' });
          break;
        case '/menu':
          uni.navigateTo({ url: '/pages/menu/list' });
          break;
        case '/setting':
          uni.showToast({
            title: '系统设置页面',
            icon: 'none'
          });
          break;
      }
    },
    
    goToUserCenter() {
      this.showUserMenu = false;
      uni.navigateTo({ url: '/pages/user/detail?id=' + this.userInfo.id });
    },
    
    goToUserList() {
      uni.navigateTo({ url: '/pages/user/list' });
    },
    
    goToRoleList() {
      uni.navigateTo({ url: '/pages/role/list' });
    },
    
    goToMenuList() {
      uni.navigateTo({ url: '/pages/menu/list' });
    },
    
    goToSetting() {
      uni.showToast({
        title: '系统设置',
        icon: 'none'
      });
    },
    
    logout() {
      uni.showModal({
        title: '提示',
        content: '确定要退出登录吗？',
        success: (res) => {
          if (res.confirm) {
            // 清空登录信息
            storage.clearAuthData();
            
            // 跳转到登录页
            uni.reLaunch({
              url: '/pages/login/login'
            });
            
            uni.showToast({
              title: '已退出登录',
              icon: 'success'
            });
          }
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.container {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f5f5;
  
  .header {
    height: 80rpx;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 40rpx;
    box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.1);
    position: relative;
    
    .header-left {
      .welcome {
        font-size: 28rpx;
        color: #333;
        font-weight: bold;
      }
    }
    
    .header-right {
      .user-info {
        display: flex;
        align-items: center;
        padding: 10rpx 20rpx;
        border-radius: 20rpx;
        background: #f8f9fa;
        cursor: pointer;
        
        .avatar {
          width: 50rpx;
          height: 50rpx;
          border-radius: 50%;
          margin-right: 20rpx;
        }
        
        .user-detail {
          display: flex;
          flex-direction: column;
          margin-right: 20rpx;
          
          .name {
            font-size: 24rpx;
            color: #333;
            font-weight: bold;
            margin-bottom: 4rpx;
          }
          
          .id {
            font-size: 20rpx;
            color: #666;
          }
        }
        
        .icon {
          font-size: 20rpx;
          color: #999;
        }
      }
      
      .user-menu {
        position: absolute;
        top: 90rpx;
        right: 40rpx;
        background: #fff;
        border-radius: 10rpx;
        box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.1);
        z-index: 1000;
        
        .menu-item {
          padding: 20rpx 30rpx;
          display: flex;
          align-items: center;
          white-space: nowrap;
          border-bottom: 1rpx solid #eee;
          cursor: pointer;
          
          &:last-child {
            border-bottom: none;
          }
          
          &:hover {
            background: #f8f9fa;
          }
          
          .menu-icon {
            margin-right: 15rpx;
            font-size: 24rpx;
          }
        }
      }
    }
  }
  
  .main-content {
    flex: 1;
    display: flex;
    
    .sidebar {
      width: 200rpx;
      background: #fff;
      border-right: 1rpx solid #e8e8e8;
      padding: 20rpx 0;
      
      .menu-item {
        display: flex;
        align-items: center;
        padding: 20rpx 30rpx;
        cursor: pointer;
        transition: all 0.3s;
        border-left: 4rpx solid transparent;
        
        &:hover {
          background: #f5f7fa;
        }
        
        &.active {
          background: #e8f4ff;
          border-left-color: #007aff;
          color: #007aff;
          
          .menu-icon, .menu-text {
            color: #007aff;
          }
        }
        
        .menu-icon {
          font-size: 24rpx;
          margin-right: 15rpx;
          color: #666;
        }
        
        .menu-text {
          font-size: 24rpx;
          color: #333;
        }
      }
    }
    
    .content {
      flex: 1;
      padding: 30rpx;
      
      .content-header {
        margin-bottom: 30rpx;
        
        .page-title {
          font-size: 36rpx;
          font-weight: bold;
          color: #333;
        }
      }
      
      .dashboard {
        .stats-card {
          display: flex;
          background: #fff;
          border-radius: 20rpx;
          padding: 40rpx;
          margin-bottom: 30rpx;
          box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.05);
          
          .stat-item {
            flex: 1;
            text-align: center;
            border-right: 1rpx solid #eee;
            
            &:last-child {
              border-right: none;
            }
            
            .stat-number {
              display: block;
              font-size: 48rpx;
              font-weight: bold;
              color: #007aff;
              margin-bottom: 10rpx;
            }
            
            .stat-label {
              display: block;
              font-size: 24rpx;
              color: #666;
            }
          }
        }
        
        .welcome-card {
          background: #fff;
          border-radius: 20rpx;
          padding: 40rpx;
          margin-bottom: 30rpx;
          box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.05);
          
          .welcome-title {
            display: block;
            font-size: 32rpx;
            font-weight: bold;
            color: #333;
            margin-bottom: 10rpx;
          }
          
          .welcome-subtitle {
            display: block;
            font-size: 24rpx;
            color: #666;
            margin-bottom: 30rpx;
          }
          
          .info-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 20rpx;
            
            .info-item {
              .info-label {
                color: #999;
                font-size: 24rpx;
              }
              
              .info-value {
                color: #333;
                font-size: 24rpx;
                font-weight: bold;
              }
            }
          }
        }
        
        .quick-actions {
          background: #fff;
          border-radius: 20rpx;
          padding: 40rpx;
          box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.05);
          
          .section-title {
            display: block;
            font-size: 28rpx;
            font-weight: bold;
            color: #333;
            margin-bottom: 30rpx;
          }
          
          .action-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 30rpx;
            
            .action-item {
              display: flex;
              flex-direction: column;
              align-items: center;
              padding: 30rpx;
              background: #f8f9fa;
              border-radius: 15rpx;
              cursor: pointer;
              transition: all 0.3s;
              
              &:hover {
                background: #e8f4ff;
                transform: translateY(-5rpx);
                box-shadow: 0 10rpx 20rpx rgba(0,0,0,0.1);
              }
              
              .action-icon {
                font-size: 48rpx;
                margin-bottom: 20rpx;
              }
              
              .action-text {
                font-size: 24rpx;
                color: #333;
              }
            }
          }
        }
      }
    }
  }
}
</style>
