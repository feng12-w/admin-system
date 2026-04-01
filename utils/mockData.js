// 模拟数据库数据
export const mockData = {
  // 用户数据
  users: [
    {
      id: 1,
      studentNo: '23136501247',
      username: '冯秀清',
      password: '123456', // 实际应为加密后的密码
      phone: '13800138000',
      roleId: 1,
      status: 1, // 1-启用 0-禁用
      createTime: '2024-01-01 10:00:00'
    },
    {
      id: 2,
      studentNo: '23136501248',
      username: '张三',
      password: '123456',
      phone: '13800138001',
      roleId: 2,
      status: 1,
      createTime: '2024-01-02 10:00:00'
    },
    {
      id: 3,
      studentNo: '23136501249',
      username: '李四',
      password: '123456',
      phone: '13800138002',
      roleId: 2,
      status: 1,
      createTime: '2024-01-03 10:00:00'
    }
  ],
  
  // 角色数据
  roles: [
    {
      id: 1,
      roleName: '管理员',
      roleCode: 'admin',
      description: '系统管理员，拥有所有权限',
      createTime: '2024-01-01 10:00:00'
    },
    {
      id: 2,
      roleName: '普通用户',
      roleCode: 'user',
      description: '普通用户，只有查看权限',
      createTime: '2024-01-01 10:00:00'
    }
  ],
  
  // 菜单数据
  menus: [
    {
      id: 1,
      menuName: '系统管理',
      icon: 'settings',
      path: '/system',
      component: 'Layout',
      perms: null,
      parentId: 0,
      sortOrder: 1,
      children: [
        {
          id: 2,
          menuName: '用户管理',
          icon: 'people',
          path: '/system/user',
          component: 'system/user/index',
          perms: 'system:user:list',
          parentId: 1,
          sortOrder: 1
        },
        {
          id: 3,
          menuName: '角色管理',
          icon: 'shield-person',
          path: '/system/role',
          component: 'system/role/index',
          perms: 'system:role:list',
          parentId: 1,
          sortOrder: 2
        },
        {
          id: 4,
          menuName: '菜单管理',
          icon: 'menu-app',
          path: '/system/menu',
          component: 'system/menu/index',
          perms: 'system:menu:list',
          parentId: 1,
          sortOrder: 3
        }
      ]
    },
    {
      id: 5,
      menuName: '内容管理',
      icon: 'document-text',
      path: '/content',
      component: 'Layout',
      perms: null,
      parentId: 0,
      sortOrder: 2
    }
  ],
  
  // 权限数据
  permissions: {
    admin: ['*'], // 管理员拥有所有权限
    user: [
      'dashboard:view',
      'content:view',
      'system:user:view'
    ]
  }
};

// 模拟接口响应
export const mockResponse = (data, message = '操作成功', code = 200) => {
  return {
    code,
    message,
    data,
    timestamp: new Date().getTime()
  };
};