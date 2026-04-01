// 封装uni-app的本地存储
export default {
  // 设置存储
  set(key, value) {
    try {
      uni.setStorageSync(key, value);
    } catch (e) {
      console.error('存储失败:', e);
    }
  },
  
  // 获取存储
  get(key) {
    try {
      return uni.getStorageSync(key);
    } catch (e) {
      console.error('获取存储失败:', e);
      return null;
    }
  },
  
  // 移除存储
  remove(key) {
    try {
      uni.removeStorageSync(key);
    } catch (e) {
      console.error('移除存储失败:', e);
    }
  },
  
  // 清空所有存储
  clear() {
    try {
      uni.clearStorageSync();
    } catch (e) {
      console.error('清空存储失败:', e);
    }
  },
  
  // 用户相关存储
  setToken(token) {
    this.set('token', token);
  },
  
  getToken() {
    return this.get('token');
  },
  
  removeToken() {
    this.remove('token');
  },
  
  setUserInfo(userInfo) {
    this.set('userInfo', userInfo);
  },
  
  getUserInfo() {
    return this.get('userInfo');
  },
  
  removeUserInfo() {
    this.remove('userInfo');
  },
  
  setMenus(menus) {
    this.set('menus', menus);
  },
  
  getMenus() {
    return this.get('menus');
  },
  
  removeMenus() {
    this.remove('menus');
  },
  
  // 清空所有用户相关数据
  clearAuthData() {
    this.removeToken();
    this.removeUserInfo();
    this.removeMenus();
  }
};