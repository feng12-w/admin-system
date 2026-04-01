<template>
  <!-- 在操作列添加 -->
  <view class="table-cell" style="width: 200rpx;">
    <button class="action-btn edit" @click="editUser(user)">编辑</button>
    <button class="action-btn detail" @click="viewDetail(user.id)">详情</button>
    <!-- ... -->
  </view>

  <view class="user-list-container">
    <!-- 顶部工具栏 -->
    <view class="toolbar">
      <view class="search-box">
        <input 
          v-model="searchKeyword" 
          class="search-input" 
          placeholder="搜索用户..." 
          @input="handleSearch"
        />
        <text class="search-icon">🔍</text>
      </view>
      
      <button class="add-btn" @click="showAddDialog = true">
        <text>+ 新增用户</text>
      </button>
    </view>
    
    <!-- 用户列表 -->
    <view class="user-table">
      <view class="table-header">
        <view class="table-cell" style="width: 60rpx;">序号</view>
        <view class="table-cell" style="width: 200rpx;">学号</view>
        <view class="table-cell" style="width: 150rpx;">姓名</view>
        <view class="table-cell" style="width: 200rpx;">手机号</view>
        <view class="table-cell" style="width: 120rpx;">角色</view>
        <view class="table-cell" style="width: 120rpx;">状态</view>
        <view class="table-cell" style="width: 180rpx;">创建时间</view>
        <view class="table-cell" style="width: 200rpx;">操作</view>
      </view>
      
      <view v-if="loading" class="loading">加载中...</view>
      
      <view v-else-if="users.length === 0" class="empty">暂无数据</view>
      
      <view v-else class="table-body">
        <view 
          v-for="(user, index) in displayedUsers" 
          :key="user.id" 
          class="table-row"
        >
          <view class="table-cell" style="width: 60rpx;">{{ index + 1 }}</view>
          <view class="table-cell" style="width: 200rpx;">{{ user.studentNo }}</view>
          <view class="table-cell" style="width: 150rpx;">
            <text class="user-name">{{ user.username }}</text>
            <text v-if="user.id === 1" class="admin-tag">管理员</text>
          </view>
          <view class="table-cell" style="width: 200rpx;">{{ user.phone }}</view>
          <view class="table-cell" style="width: 120rpx;">
            <text :class="['role-tag', user.roleId === 1 ? 'admin-role' : 'user-role']">
              {{ user.roleId === 1 ? '管理员' : '普通用户' }}
            </text>
          </view>
          <view class="table-cell" style="width: 120rpx;">
            <text :class="['status-tag', user.status === 1 ? 'active' : 'inactive']">
              {{ user.status === 1 ? '启用' : '禁用' }}
            </text>
          </view>
          <view class="table-cell" style="width: 180rpx;">{{ user.createTime }}</view>
          <view class="table-cell" style="width: 200rpx;">
            <button class="action-btn edit" @click="editUser(user)">编辑</button>
            <button 
              v-if="user.id !== 1" 
              class="action-btn delete" 
              @click="deleteUser(user.id)"
            >
              {{ user.status === 1 ? '禁用' : '启用' }}
            </button>
            <button v-if="user.id !== 1" class="action-btn delete" @click="confirmDelete(user.id)">
              删除
            </button>
          </view>
        </view>
      </view>
    </view>
    
    <!-- 分页 -->
    <view class="pagination" v-if="users.length > 0">
      <button 
        class="page-btn" 
        :disabled="currentPage === 1" 
        @click="prevPage"
      >
        上一页
      </button>
      <text class="page-info">第 {{ currentPage }} 页 / 共 {{ totalPages }} 页</text>
      <button 
        class="page-btn" 
        :disabled="currentPage === totalPages" 
        @click="nextPage"
      >
        下一页
      </button>
    </view>
    
    <!-- 新增/编辑弹窗 -->
    <view v-if="showAddDialog" class="modal-mask" @click="closeModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{ isEdit ? '编辑用户' : '新增用户' }}</text>
          <text class="modal-close" @click="closeModal">×</text>
        </view>
        
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">学号</text>
            <input 
              v-model="editForm.studentNo" 
              class="form-input" 
              placeholder="请输入学号" 
              :disabled="isEdit"
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">姓名</text>
            <input 
              v-model="editForm.username" 
              class="form-input" 
              placeholder="请输入姓名" 
            />
          </view>
          
          <view v-if="!isEdit" class="form-item">
            <text class="form-label">密码</text>
            <input 
              v-model="editForm.password" 
              class="form-input" 
              type="password" 
              placeholder="请输入密码" 
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">手机号</text>
            <input 
              v-model="editForm.phone" 
              class="form-input" 
              placeholder="请输入手机号" 
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">角色</text>
            <picker 
              :value="editForm.roleId" 
              :range="roleOptions" 
              range-key="label"
              @change="onRoleChange"
            >
              <view class="picker">{{ roleText }}</view>
            </picker>
          </view>
          
          <view class="form-item">
            <text class="form-label">状态</text>
            <switch 
              :checked="editForm.status === 1" 
              @change="onStatusChange" 
              color="#007aff"
            />
            <text class="switch-label">{{ editForm.status === 1 ? '启用' : '禁用' }}</text>
          </view>
        </view>
        
        <view class="modal-footer">
          <button class="modal-btn cancel" @click="closeModal">取消</button>
          <button class="modal-btn confirm" @click="saveUser">{{ isEdit ? '保存' : '新增' }}</button>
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
      loading: false,
      searchKeyword: '',
      currentPage: 1,
      pageSize: 10,
      users: [],
      showAddDialog: false,
      isEdit: false,
      editForm: {
        id: null,
        studentNo: '',
        username: '',
        password: '',
        phone: '',
        roleId: 2,
        status: 1
      },
      roleOptions: [
        { value: 1, label: '管理员' },
        { value: 2, label: '普通用户' }
      ]
    };
  },
  computed: {
    // 筛选用户
    filteredUsers() {
      if (!this.searchKeyword) return this.users;
      const keyword = this.searchKeyword.toLowerCase();
      return this.users.filter(user => 
        user.studentNo.includes(keyword) ||
        user.username.toLowerCase().includes(keyword) ||
        user.phone.includes(keyword)
      );
    },
    
    // 分页数据
    displayedUsers() {
      const start = (this.currentPage - 1) * this.pageSize;
      const end = start + this.pageSize;
      return this.filteredUsers.slice(start, end);
    },
    
    // 总页数
    totalPages() {
      return Math.ceil(this.filteredUsers.length / this.pageSize) || 1;
    },
    
    // 角色文本
    roleText() {
      const role = this.roleOptions.find(r => r.value === this.editForm.roleId);
      return role ? role.label : '请选择角色';
    }
  },
  onLoad() {
    this.loadUsers();
  },
  methods: {
    // 模拟加载用户数据
    loadUsers() {
      this.loading = true;
      setTimeout(() => {
        // 从本地存储获取用户数据
        let users = storage.get('userList') || [];
        
        // 如果没有数据，使用模拟数据
        if (users.length === 0) {
          users = [
            {
              id: 1,
              studentNo: '23136501247',
              username: '冯秀清',
              password: '123456',
              phone: '13800138000',
              roleId: 1,
              status: 1,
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
            },
            {
              id: 4,
              studentNo: '23136501250',
              username: '王五',
              password: '123456',
              phone: '13800138003',
              roleId: 2,
              status: 0,
              createTime: '2024-01-04 10:00:00'
            },
            {
              id: 5,
              studentNo: '23136501251',
              username: '赵六',
              password: '123456',
              phone: '13800138004',
              roleId: 2,
              status: 1,
              createTime: '2024-01-05 10:00:00'
            }
          ];
        }
        
        this.users = users;
        storage.set('userList', users);
        this.loading = false;
      }, 500);
    },
    
    // 搜索处理
    handleSearch() {
      this.currentPage = 1;
    },
    
    // 编辑用户
    editUser(user) {
      this.isEdit = true;
      this.editForm = { ...user };
      this.showAddDialog = true;
    },
    
    // 切换用户状态
    deleteUser(id) {
      const index = this.users.findIndex(user => user.id === id);
      if (index !== -1) {
        this.users[index].status = this.users[index].status === 1 ? 0 : 1;
        storage.set('userList', this.users);
        uni.showToast({
          title: '状态已更新',
          icon: 'success'
        });
      }
    },
    
    // 确认删除
    confirmDelete(id) {
      uni.showModal({
        title: '提示',
        content: '确定要删除这个用户吗？',
        success: (res) => {
          if (res.confirm) {
            this.deleteUserById(id);
          }
        }
      });
    },
    
    // 删除用户
    deleteUserById(id) {
      if (id === 1) {
        uni.showToast({
          title: '管理员不能删除',
          icon: 'error'
        });
        return;
      }
      
      this.users = this.users.filter(user => user.id !== id);
      storage.set('userList', this.users);
      uni.showToast({
        title: '删除成功',
        icon: 'success'
      });
    },
    
    // 打开新增弹窗
    openAddDialog() {
      this.isEdit = false;
      this.editForm = {
        id: null,
        studentNo: '',
        username: '',
        password: '',
        phone: '',
        roleId: 2,
        status: 1
      };
      this.showAddDialog = true;
    },
    
    // 关闭弹窗
    closeModal() {
      this.showAddDialog = false;
    },
    
    // 角色选择变化
    onRoleChange(e) {
      this.editForm.roleId = this.roleOptions[e.detail.value].value;
    },
    
    // 状态切换
    onStatusChange(e) {
      this.editForm.status = e.detail.value ? 1 : 0;
    },
    
    // 保存用户
    saveUser() {
      // 表单验证
      if (!this.editForm.studentNo) {
        uni.showToast({
          title: '请输入学号',
          icon: 'none'
        });
        return;
      }
      
      if (!this.editForm.username) {
        uni.showToast({
          title: '请输入姓名',
          icon: 'none'
        });
        return;
      }
      
      if (!this.isEdit && !this.editForm.password) {
        uni.showToast({
          title: '请输入密码',
          icon: 'none'
        });
        return;
      }
      
      if (this.editForm.phone && !/^1[3-9]\d{9}$/.test(this.editForm.phone)) {
        uni.showToast({
          title: '请输入正确的手机号',
          icon: 'none'
        });
        return;
      }
      
      if (this.isEdit) {
        // 编辑用户
        const index = this.users.findIndex(user => user.id === this.editForm.id);
        if (index !== -1) {
          this.users[index] = { ...this.users[index], ...this.editForm };
        }
        uni.showToast({
          title: '编辑成功',
          icon: 'success'
        });
      } else {
        // 新增用户
        // 检查学号是否已存在
        if (this.users.some(user => user.studentNo === this.editForm.studentNo)) {
          uni.showToast({
            title: '学号已存在',
            icon: 'none'
          });
          return;
        }
        
        const newUser = {
          ...this.editForm,
          id: Date.now(), // 使用时间戳作为ID
          createTime: new Date().toLocaleString('zh-CN')
        };
        this.users.unshift(newUser);
        uni.showToast({
          title: '新增成功',
          icon: 'success'
        });
      }
      
      // 保存到本地存储
      storage.set('userList', this.users);
      this.closeModal();
    },
    
    // 分页
    prevPage() {
      if (this.currentPage > 1) {
        this.currentPage--;
      }
    },
    
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++;
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.user-list-container {
  padding: 30rpx;
  background: #f5f5f5;
  min-height: 100vh;
  
  .toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30rpx;
    
    .search-box {
      flex: 1;
      margin-right: 20rpx;
      position: relative;
      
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
      
      text {
        display: block;
        line-height: 60rpx;
      }
    }
  }
  
  .user-table {
    background: #fff;
    border-radius: 20rpx;
    overflow: hidden;
    box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.05);
    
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
    }
    
    .loading, .empty {
      padding: 100rpx 0;
      text-align: center;
      color: #999;
      font-size: 24rpx;
    }
    
    .table-body {
      .table-row {
        display: flex;
        padding: 20rpx 0;
        border-bottom: 1rpx solid #eee;
        align-items: center;
        
        &:hover {
          background: #f9f9f9;
        }
        
        &:last-child {
          border-bottom: none;
        }
        
        .user-name {
          display: block;
          margin-bottom: 5rpx;
        }
        
        .admin-tag {
          display: inline-block;
          padding: 2rpx 8rpx;
          background: #007aff;
          color: #fff;
          border-radius: 4rpx;
          font-size: 20rpx;
        }
        
        .role-tag, .status-tag {
          display: inline-block;
          padding: 4rpx 12rpx;
          border-radius: 6rpx;
          font-size: 22rpx;
        }
        
        .admin-role {
          background: #e8f4ff;
          color: #007aff;
        }
        
        .user-role {
          background: #f0f0f0;
          color: #666;
        }
        
        .active {
          background: #e8ffe8;
          color: #52c41a;
        }
        
        .inactive {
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
          
          &.edit {
            background: #007aff;
            color: #fff;
          }
          
          &.delete {
            background: #ff4d4f;
            color: #fff;
          }
        }
      }
    }
  }
  
  .pagination {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 30rpx;
    
    .page-btn {
      width: 120rpx;
      height: 50rpx;
      background: #fff;
      border: 1rpx solid #e0e0e0;
      border-radius: 8rpx;
      font-size: 24rpx;
      margin: 0 20rpx;
      
      &:disabled {
        color: #ccc;
        border-color: #eee;
      }
    }
    
    .page-info {
      font-size: 24rpx;
      color: #666;
    }
  }
  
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
  }
  
  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 30rpx 40rpx;
    border-bottom: 1rpx solid #eee;
    
    .modal-title {
      font-size: 28rpx;
      font-weight: bold;
      color: #333;
    }
    
    .modal-close {
      font-size: 40rpx;
      color: #999;
      cursor: pointer;
    }
  }
  
  .modal-body {
    padding: 40rpx;
    
    .form-item {
      margin-bottom: 30rpx;
      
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
        
        &:disabled {
          background: #f5f5f5;
          color: #999;
        }
      }
      
      .picker {
        width: 100%;
        height: 60rpx;
        line-height: 60rpx;
        padding: 0 20rpx;
        border: 1rpx solid #e0e0e0;
        border-radius: 8rpx;
        color: #333;
      }
      
      .switch-label {
        margin-left: 20rpx;
        font-size: 24rpx;
        color: #333;
      }
    }
  }
  
  .modal-footer {
    display: flex;
    padding: 20rpx 40rpx 40rpx;
    
    .modal-btn {
      flex: 1;
      height: 60rpx;
      line-height: 60rpx;
      border: none;
      border-radius: 8rpx;
      font-size: 24rpx;
      
      &.cancel {
        background: #f5f5f5;
        color: #333;
        margin-right: 20rpx;
      }
      
      &.confirm {
        background: #007aff;
        color: #fff;
      }
    }
  }
}
</style>