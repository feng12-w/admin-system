<!-- 菜单项组件（递归组件） -->
<template name="menu-item">
  <view>
    <!-- 当前菜单项 -->
    <view class="table-row" :style="{ paddingLeft: level * 40 + 'rpx' }">
      <view class="table-cell" style="width: 60rpx;">
        <text v-if="menu.children && menu.children.length > 0" 
              class="expand-icon" 
              @click="toggleExpand(menu)">
          {{ expandedMenus.includes(menu.id) ? '−' : '+' }}
        </text>
      </view>
      <view class="table-cell" style="width: 200rpx;">
        <view class="menu-name">
          <text class="menu-icon">{{ menu.icon }}</text>
          <text>{{ menu.menuName }}</text>
        </view>
      </view>
      <view class="table-cell" style="width: 200rpx;">
        <text class="menu-icon-display">{{ menu.icon }}</text>
      </view>
      <view class="table-cell" style="width: 250rpx;">
        <text class="path">{{ menu.path || '-' }}</text>
      </view>
      <view class="table-cell" style="width: 200rpx;">
        <text class="perms">{{ menu.perms || '-' }}</text>
      </view>
      <view class="table-cell" style="width: 100rpx;">
        <text>{{ menu.sortOrder }}</text>
      </view>
      <view class="table-cell" style="width: 100rpx;">
        <text :class="['status-tag', menu.visible === 1 ? 'active' : 'inactive']">
          {{ menu.visible === 1 ? '显示' : '隐藏' }}
        </text>
      </view>
      <view class="table-cell" style="width: 180rpx;">
        <button class="action-btn edit" @click="emit('edit', menu)">编辑</button>
        <button class="action-btn delete" @click="emit('delete', menu.id)">删除</button>
      </view>
    </view>
    
    <!-- 子菜单（递归） -->
    <view v-if="expandedMenus.includes(menu.id) && menu.children && menu.children.length > 0">
      <menu-item 
        v-for="child in menu.children" 
        :key="child.id" 
        :menu="child" 
        :level="level + 1"
        @edit="emit('edit', $event)"
        @delete="emit('delete', $event)"
      />
    </view>
  </view>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import auth from '@/utils/auth.js';
import storage from '@/utils/storage.js';

export default {
  name: 'MenuList',
  
  setup() {
    // 数据
    const loading = ref(false);
    const searchKeyword = ref('');
    const menus = ref([]);
    const expandedMenus = ref([]);
    const showAddDialog = ref(false);
    const isEdit = ref(false);
    const editForm = ref({
      id: null,
      menuName: '',
      icon: '',
      path: '',
      perms: '',
      parentId: 0,
      sortOrder: 0,
      visible: 1
    });
    
    // 从本地存储获取菜单数据
    const loadMenus = () => {
      loading.value = true;
      setTimeout(() => {
        // 尝试从本地存储获取
        let storedMenus = storage.get('menus') || [];
        
        // 如果没有数据，使用默认数据
        if (storedMenus.length === 0) {
          storedMenus = [
            {
              id: 1,
              menuName: '系统管理',
              icon: '⚙️',
              path: '/system',
              perms: null,
              parentId: 0,
              sortOrder: 1,
              visible: 1,
              children: [
                {
                  id: 2,
                  menuName: '用户管理',
                  icon: '👥',
                  path: '/system/user',
                  perms: 'system:user:list',
                  parentId: 1,
                  sortOrder: 1,
                  children: []
                },
                {
                  id: 3,
                  menuName: '角色管理',
                  icon: '🛡️',
                  path: '/system/role',
                  perms: 'system:role:list',
                  parentId: 1,
                  sortOrder: 2,
                  children: []
                },
                {
                  id: 4,
                  menuName: '菜单管理',
                  icon: '📁',
                  path: '/system/menu',
                  perms: 'system:menu:list',
                  parentId: 1,
                  sortOrder: 3,
                  children: []
                }
              ]
            },
            {
              id: 5,
              menuName: '仪表盘',
              icon: '📊',
              path: '/dashboard',
              perms: 'dashboard:view',
              parentId: 0,
              sortOrder: 0,
              visible: 1,
              children: []
            },
            {
              id: 6,
              menuName: '内容管理',
              icon: '📄',
              path: '/content',
              perms: 'content:view',
              parentId: 0,
              sortOrder: 2,
              visible: 1,
              children: []
            }
          ];
        }
        
        menus.value = storedMenus;
        storage.set('menus', storedMenus);
        loading.value = false;
      }, 500);
    };
    
    // 搜索过滤
    const filteredMenus = computed(() => {
      if (!searchKeyword.value.trim()) return menus.value;
      
      const keyword = searchKeyword.value.toLowerCase();
      
      const filterMenuTree = (menuList) => {
        return menuList.filter(menu => {
          const matchCurrent = menu.menuName.toLowerCase().includes(keyword) ||
                             (menu.path && menu.path.toLowerCase().includes(keyword)) ||
                             (menu.perms && menu.perms.toLowerCase().includes(keyword));
          
          if (menu.children && menu.children.length > 0) {
            const filteredChildren = filterMenuTree(menu.children);
            menu.children = filteredChildren;
            return matchCurrent || filteredChildren.length > 0;
          }
          
          return matchCurrent;
        });
      };
      
      return filterMenuTree([...menus.value]);
    });
    
    // 父菜单选项
    const parentMenuOptions = computed(() => {
      const options = [{ value: 0, label: '无（一级菜单）' }];
      
      const getParentOptions = (menuList, level = 0) => {
        menuList.forEach(menu => {
          options.push({
            value: menu.id,
            label: '├' + '─'.repeat(level) + ' ' + menu.menuName
          });
          
          if (menu.children && menu.children.length > 0) {
            getParentOptions(menu.children, level + 1);
          }
        });
      };
      
      getParentOptions(menus.value);
      return options;
    });
    
    const parentMenuText = computed(() => {
      const option = parentMenuOptions.value.find(opt => opt.value === editForm.value.parentId);
      return option ? option.label : '请选择父菜单';
    });
    
    // 权限检查
    const hasPermission = (permission) => {
      return auth.hasPermission(permission);
    };
    
    // 方法
    const handleSearch = () => {
      // 重置展开状态
      expandedMenus.value = [];
    };
    
    const toggleExpand = (menu) => {
      const index = expandedMenus.value.indexOf(menu.id);
      if (index > -1) {
        expandedMenus.value.splice(index, 1);
      } else {
        expandedMenus.value.push(menu.id);
      }
    };
    
    const addMenu = () => {
      isEdit.value = false;
      editForm.value = {
        id: null,
        menuName: '',
        icon: '',
        path: '',
        perms: '',
        parentId: 0,
        sortOrder: 0,
        visible: 1
      };
      showAddDialog.value = true;
    };
    
    const editMenu = (menu) => {
      isEdit.value = true;
      editForm.value = { ...menu };
      showAddDialog.value = true;
    };
    
    const saveMenu = () => {
      // 验证
      if (!editForm.value.menuName.trim()) {
        uni.showToast({
          title: '请输入菜单名称',
          icon: 'none'
        });
        return;
      }
      
      if (isEdit.value) {
        // 编辑菜单
        const findAndUpdateMenu = (menuList) => {
          for (let i = 0; i < menuList.length; i++) {
            if (menuList[i].id === editForm.value.id) {
              menuList[i] = { ...menuList[i], ...editForm.value };
              return true;
            }
            
            if (menuList[i].children && menuList[i].children.length > 0) {
              if (findAndUpdateMenu(menuList[i].children)) {
                return true;
              }
            }
          }
          return false;
        };
        
        if (findAndUpdateMenu(menus.value)) {
          uni.showToast({
            title: '菜单更新成功',
            icon: 'success'
          });
        }
      } else {
        // 新增菜单
        const newMenu = {
          ...editForm.value,
          id: Date.now(),
          children: []
        };
        
        if (editForm.value.parentId === 0) {
          // 添加到一级菜单
          menus.value.push(newMenu);
        } else {
          // 添加到子菜单
          const findParentAndAdd = (menuList) => {
            for (let i = 0; i < menuList.length; i++) {
              if (menuList[i].id === editForm.value.parentId) {
                if (!menuList[i].children) {
                  menuList[i].children = [];
                }
                menuList[i].children.push(newMenu);
                return true;
              }
              
              if (menuList[i].children && menuList[i].children.length > 0) {
                if (findParentAndAdd(menuList[i].children)) {
                  return true;
                }
              }
            }
            return false;
          };
          
          findParentAndAdd(menus.value);
        }
        
        uni.showToast({
          title: '菜单新增成功',
          icon: 'success'
        });
      }
      
      // 保存到本地存储
      storage.set('menus', menus.value);
      closeModal();
    };
    
    const confirmDelete = (id) => {
      uni.showModal({
        title: '提示',
        content: '确定要删除这个菜单吗？删除后不可恢复！',
        success: (res) => {
          if (res.confirm) {
            deleteMenu(id);
          }
        }
      });
    };
    
    const deleteMenu = (id) => {
      const findAndDeleteMenu = (menuList) => {
        for (let i = 0; i < menuList.length; i++) {
          if (menuList[i].id === id) {
            menuList.splice(i, 1);
            return true;
          }
          
          if (menuList[i].children && menuList[i].children.length > 0) {
            if (findAndDeleteMenu(menuList[i].children)) {
              return true;
            }
          }
        }
        return false;
      };
      
      if (findAndDeleteMenu(menus.value)) {
        uni.showToast({
          title: '删除成功',
          icon: 'success'
        });
        storage.set('menus', menus.value);
      }
    };
    
    const onParentChange = (e) => {
      editForm.value.parentId = parentMenuOptions.value[e.detail.value].value;
    };
    
    const onVisibleChange = (e) => {
      editForm.value.visible = e.detail.value ? 1 : 0;
    };
    
    const closeModal = () => {
      showAddDialog.value = false;
    };
    
    // 生命周期
    onMounted(() => {
      // 检查权限
      if (!hasPermission('system:menu:list')) {
        uni.showToast({
          title: '无权限访问',
          icon: 'none'
        });
        uni.navigateBack();
        return;
      }
      
      loadMenus();
    });
    
    return {
      loading,
      searchKeyword,
      menus: filteredMenus,
      expandedMenus,
      showAddDialog,
      isEdit,
      editForm,
      parentMenuOptions,
      parentMenuText,
      
      handleSearch,
      toggleExpand,
      addMenu,
      editMenu,
      saveMenu,
      confirmDelete,
      onParentChange,
      onVisibleChange,
      closeModal,
      hasPermission
    };
  }
};
</script>

<style scoped>
.menu-list-container {
  padding: 30rpx;
  background: #f5f5f5;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 30rpx;
}

.page-title {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.page-subtitle {
  display: block;
  font-size: 24rpx;
  color: #666;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30rpx;
}

.search-box {
  flex: 1;
  margin-right: 20rpx;
  position: relative;
}

.search-input {
  width: 100%;
  height: 60rpx;
  padding: 0 60rpx 0 20rpx;
  background: #fff;
  border: 2rpx solid #e0e0e0;
  border-radius: 30rpx;
  font-size: 24rpx;
}

.search-icon {
  position: absolute;
  right: 20rpx;
  top: 50%;
  transform: translateY(-50%);
  color: #999;
}

.add-btn {
  width: 160rpx;
  height: 60rpx;
  background: #007aff;
  color: #fff;
  border: none;
  border-radius: 30rpx;
  font-size: 24rpx;
  white-space: nowrap;
}

.menu-table {
  background: #fff;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.05);
}

.table-header {
  display: flex;
  background: #f8f9fa;
  border-bottom: 2rpx solid #e0e0e0;
  padding: 20rpx 0;
  font-weight: bold;
  color: #333;
  font-size: 24rpx;
}

.table-cell {
  padding: 0 20rpx;
  text-align: center;
  line-height: 40rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.loading, .empty {
  padding: 100rpx 0;
  text-align: center;
  color: #999;
  font-size: 24rpx;
}

.table-row {
  display: flex;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #eee;
  align-items: center;
  transition: background-color 0.3s;
}

.table-row:hover {
  background: #f9f9f9;
}

.expand-icon {
  display: inline-block;
  width: 30rpx;
  height: 30rpx;
  line-height: 30rpx;
  text-align: center;
  background: #f0f0f0;
  border-radius: 4rpx;
  cursor: pointer;
  user-select: none;
}

.menu-name {
  display: flex;
  align-items: center;
}

.menu-icon {
  margin-right: 10rpx;
  font-size: 24rpx;
}

.menu-icon-display {
  font-size: 24rpx;
}

.path, .perms {
  color: #666;
  font-size: 22rpx;
  word-break: break-all;
}

.status-tag {
  display: inline-block;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
  font-size: 22rpx;
}

.status-tag.active {
  background: #e8ffe8;
  color: #52c41a;
}

.status-tag.inactive {
  background: #ffe8e8;
  color: #ff4d4f;
}

.action-btn {
  display: inline-block;
  width: 80rpx;
  height: 40rpx;
  line-height: 40rpx;
  padding: 0;
  margin: 0 5rpx;
  border: none;
  border-radius: 8rpx;
  font-size: 20rpx;
  cursor: pointer;
}

.action-btn.edit {
  background: #007aff;
  color: #fff;
}

.action-btn.delete {
  background: #ff4d4f;
  color: #fff;
}

/* 弹窗样式 */
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  width: 600rpx;
  background: #fff;
  border-radius: 20rpx;
  overflow: hidden;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx 40rpx;
  border-bottom: 1rpx solid #eee;
}

.modal-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
}

.modal-close {
  font-size: 40rpx;
  color: #999;
  cursor: pointer;
  line-height: 1;
}

.modal-body {
  padding: 40rpx;
}

.form-item {
  margin-bottom: 30rpx;
}

.form-label {
  display: block;
  font-size: 24rpx;
  color: #666;
  margin-bottom: 10rpx;
}

.form-input {
  width: 100%;
  height: 60rpx;
  padding: 0 20rpx;
  border: 1rpx solid #e0e0e0;
  border-radius: 8rpx;
  font-size: 24rpx;
}

.icon-preview {
  display: block;
  margin-top: 10rpx;
  font-size: 24rpx;
  color: #666;
}

.picker {
  width: 100%;
  height: 60rpx;
  line-height: 60rpx;
  padding: 0 20rpx;
  border: 1rpx solid #e0e0e0;
  border-radius: 8rpx;
  color: #333;
  background: #fff;
}

.switch-label {
  margin-left: 20rpx;
  font-size: 24rpx;
  color: #333;
}

.modal-footer {
  display: flex;
  padding: 20rpx 40rpx 40rpx;
}

.modal-btn {
  flex: 1;
  height: 60rpx;
  line-height: 60rpx;
  border: none;
  border-radius: 8rpx;
  font-size: 24rpx;
  cursor: pointer;
}

.modal-btn.cancel {
  background: #f5f5f5;
  color: #333;
  margin-right: 20rpx;
}

.modal-btn.confirm {
  background: #007aff;
  color: #fff;
}
</style>