<template>
  <view class="menu-list-container">
    <!-- 页面标题 -->
    <view class="page-header">
      <text class="page-title">菜单管理</text>
      <text class="page-subtitle">管理系统的菜单和权限</text>
    </view>

    <!-- 工具栏 -->
    <view class="toolbar">
      <view class="search-box">
        <input 
          v-model="searchKeyword" 
          class="search-input" 
          placeholder="搜索菜单..." 
          @input="handleSearch"
        />
        <text class="search-icon">🔍</text>
      </view>
      
      <button 
        v-if="hasPermission('system:menu:add')" 
        class="add-btn" 
        @click="showAddDialog = true"
      >
        <text>+ 新增菜单</text>
      </button>
    </view>

    <!-- 菜单树形表格 -->
    <view class="menu-table">
      <view class="table-header">
        <view class="table-cell" style="width: 60rpx;">#</view>
        <view class="table-cell" style="width: 200rpx;">菜单名称</view>
        <view class="table-cell" style="width: 200rpx;">图标</view>
        <view class="table-cell" style="width: 250rpx;">路径</view>
        <view class="table-cell" style="width: 200rpx;">权限标识</view>
        <view class="table-cell" style="width: 100rpx;">排序</view>
        <view class="table-cell" style="width: 100rpx;">状态</view>
        <view class="table-cell" style="width: 180rpx;">操作</view>
      </view>

      <!-- 加载状态 -->
      <view v-if="loading" class="loading">
        <text>加载中...</text>
      </view>

      <!-- 空状态 -->
      <view v-else-if="filteredMenus.length === 0" class="empty">
        <text>暂无菜单数据</text>
      </view>

      <!-- 菜单列表 -->
      <view v-else class="table-body">
        <!-- 递归渲染菜单树 -->
        <menu-item 
          v-for="menu in displayedMenus" 
          :key="menu.id" 
          :menu="menu" 
          :level="0"
          @edit="editMenu"
          @delete="confirmDelete"
        />
      </view>
    </view>

    <!-- 新增/编辑弹窗 -->
    <view v-if="showAddDialog" class="modal-mask" @click="closeModal">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">{{ isEdit ? '编辑菜单' : '新增菜单' }}</text>
          <text class="modal-close" @click="closeModal">×</text>
        </view>
        
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">菜单名称</text>
            <input 
              v-model="editForm.menuName" 
              class="form-input" 
              placeholder="请输入菜单名称" 
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">图标</text>
            <input 
              v-model="editForm.icon" 
              class="form-input" 
              placeholder="请输入图标名称或Unicode" 
            />
            <text class="icon-preview">{{ editForm.icon || '无' }}</text>
          </view>
          
          <view class="form-item">
            <text class="form-label">路径</text>
            <input 
              v-model="editForm.path" 
              class="form-input" 
              placeholder="请输入路径，如：/system/user" 
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">权限标识</text>
            <input 
              v-model="editForm.perms" 
              class="form-input" 
              placeholder="请输入权限标识，如：system:menu:list" 
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">父菜单</text>
            <picker 
              :value="editForm.parentId" 
              :range="parentMenuOptions" 
              range-key="label"
              @change="onParentChange"
            >
              <view class="picker">{{ parentMenuText }}</view>
            </picker>
          </view>
          
          <view class="form-item">
            <text class="form-label">排序</text>
            <input 
              v-model="editForm.sortOrder" 
              class="form-input" 
              type="number" 
              placeholder="请输入排序数字" 
            />
          </view>
          
          <view class="form-item">
            <text class="form-label">状态</text>
            <switch 
              :checked="editForm.visible === 1" 
              @change="onVisibleChange" 
              color="#007aff"
            />
            <text class="switch-label">{{ editForm.visible === 1 ? '显示' : '隐藏' }}</text>
          </view>
        </view>
        
        <view class="modal-footer">
          <button class="modal-btn cancel" @click="closeModal">取消</button>
          <button class="modal-btn confirm" @click="saveMenu">{{ isEdit ? '保存' : '新增' }}</button>
        </view>
      </view>
    </view>
  </view>
</template>