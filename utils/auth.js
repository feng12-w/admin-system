// utils/auth.js - 权限验证工具
import storage from './storage.js';

export default {
  // 检查是否有权限
  hasPermission(permission) {
    const userInfo = storage.getUserInfo();
    if (!userInfo) return false;
    
    // 管理员拥有所有权限
    if (userInfo.roleId === 1) {
      return true;
    }
    
    // 获取用户权限列表
    const userPermissions = storage.get('permissions') || [];
    
    // 检查是否有权限
    return userPermissions.includes(permission) || userPermissions.includes('*');
  },
  
  // 获取用户可访问的菜单
  getAccessibleMenus() {
    const userInfo = storage.getUserInfo();
    if (!userInfo) return [];
    
    // 所有菜单
    const allMenus = storage.get('allMenus') || [];
    
    // 管理员拥有所有菜单
    if (userInfo.roleId === 1) {
      return allMenus;
    }
    
    // 普通用户的菜单权限
    const userMenuPermissions = storage.get('userMenuPermissions') || [];
    
    // 过滤菜单
    return this.filterMenus(allMenus, userMenuPermissions);
  },
  
  // 递归过滤菜单
  filterMenus(menus, permissions) {
    return menus.filter(menu => {
      // 如果菜单有子菜单，递归过滤
      if (menu.children && menu.children.length > 0) {
        const filteredChildren = this.filterMenus(menu.children, permissions);
        menu.children = filteredChildren;
        return filteredChildren.length > 0;
      }
      
      // 检查菜单权限
      return !menu.perms || permissions.includes(menu.perms);
    });
  },
  
  // 初始化权限
  initPermissions() {
    const userInfo = storage.getUserInfo();
    if (!userInfo) return;
    
    // 模拟从服务器获取权限
    const allPermissions = {
      admin: ['*'], // 管理员所有权限
      user: [
        'dashboard:view',
        'system:user:view',
        'system:user:list',
        'content:view'
      ]
    };
    
    const roleId = userInfo.roleId;
    const roleKey = roleId === 1 ? 'admin' : 'user';
    const permissions = allPermissions[roleKey] || [];
    
    storage.set('permissions', permissions);
  }
};