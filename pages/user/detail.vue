<template>
  <view class="user-detail">
    <!-- 头部 -->
    <view class="profile-header">
      <view class="avatar-section">
        <image 
          :src="userInfo.avatar || '/static/default-avatar.png'" 
          class="avatar"
          @click="changeAvatar"
        />
        <text class="change-text" @click="changeAvatar">点击更换头像</text>
      </view>
      
      <view class="user-info">
        <text class="username">{{ userInfo.username }}</text>
        <text class="student-no">{{ userInfo.studentNo }}</text>
        <text class="role">{{ userInfo.roleName }}</text>
      </view>
    </view>
    
    <!-- 基本信息表单 -->
    <view class="form-section">
      <view class="form-item">
        <text class="label">学号</text>
        <input v-model="form.studentNo" class="input" disabled />
      </view>
      
      <view class="form-item">
        <text class="label">姓名</text>
        <input v-model="form.username" class="input" />
      </view>
      
      <view class="form-item">
        <text class="label">手机号</text>
        <input v-model="form.phone" class="input" />
      </view>
      
      <view class="form-item">
        <text class="label">邮箱</text>
        <input v-model="form.email" class="input" />
      </view>
      
      <view class="form-item">
        <text class="label">部门</text>
        <input v-model="form.department" class="input" />
      </view>
    </view>
    
    <!-- 操作按钮 -->
    <view class="action-buttons">
      <button class="save-btn" @click="saveUserInfo">保存信息</button>
      <button class="cancel-btn" @click="goBack">返回</button>
    </view>
  </view>
</template>

<script>
import storage from '@/utils/storage.js';

export default {
  data() {
    return {
      userInfo: {},
      form: {
        studentNo: '',
        username: '',
        phone: '',
        email: '',
        department: ''
      },
      loading: false
    };
  },
  
  onLoad(options) {
    // 从URL参数或本地存储获取用户ID
    const userId = options.id || storage.getUserInfo()?.id;
    this.loadUserInfo(userId);
  },
  
  methods: {
    // 加载用户信息
    async loadUserInfo(userId) {
      this.loading = true;
      try {
        // 这里应该调用API，先用本地存储模拟
        const users = storage.get('userList') || [];
        const user = users.find(u => u.id === parseInt(userId));
        
        if (user) {
          this.userInfo = user;
          this.form = { ...user };
        }
      } catch (error) {
        console.error('加载用户信息失败:', error);
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        });
      } finally {
        this.loading = false;
      }
    },
    
    // 🔥 头像上传功能
    async changeAvatar() {
      // 1. 选择图片
      const chooseRes = await this.chooseImage();
      if (!chooseRes) return;
      
      // 2. 上传到云存储
      const uploadRes = await this.uploadToCloud(chooseRes.tempFilePaths[0]);
      if (!uploadRes) return;
      
      // 3. 更新本地用户信息
      await this.updateUserAvatar(uploadRes.fileID);
      
      // 4. 更新显示
      this.userInfo.avatar = uploadRes.fileID;
      
      uni.showToast({
        title: '头像更新成功',
        icon: 'success'
      });
    },
    
    // 选择图片
    async chooseImage() {
      return new Promise((resolve) => {
        uni.showActionSheet({
          itemList: ['拍照', '从相册选择'],
          success: (res) => {
            const sourceType = res.tapIndex === 0 ? ['camera'] : ['album'];
            
            uni.chooseImage({
              count: 1,
              sizeType: ['compressed'],  // 压缩
              sourceType: sourceType,
              success: (chooseRes) => {
                resolve(chooseRes);
              },
              fail: (error) => {
                console.error('选择图片失败:', error);
                uni.showToast({
                  title: '选择图片失败',
                  icon: 'none'
                });
                resolve(null);
              }
            });
          },
          fail: () => {
            resolve(null);
          }
        });
      });
    },
    
    // 上传到云存储
    async uploadToCloud(filePath) {
      this.loading = true;
      
      return new Promise((resolve) => {
        // 生成唯一文件名
        const timestamp = Date.now();
        const randomStr = Math.random().toString(36).substr(2, 8);
        const fileName = `avatar_${timestamp}_${randomStr}.jpg`;
        
        if (typeof uniCloud !== 'undefined') {
          // 如果是 uniCloud 环境
          uniCloud.uploadFile({
            cloudPath: `avatar/${fileName}`,
            filePath: filePath,
            onUploadProgress: (progressEvent) => {
              const percent = Math.round((progressEvent.loaded / progressEvent.total) * 100);
              console.log(`上传进度: ${percent}%`);
            },
            success: (uploadRes) => {
              console.log('上传成功:', uploadRes);
              resolve({
                success: true,
                fileID: uploadRes.fileID,
                cloudPath: uploadRes.cloudPath
              });
            },
            fail: (error) => {
              console.error('上传失败:', error);
              uni.showToast({
                title: '上传失败',
                icon: 'none'
              });
              resolve(null);
            },
            complete: () => {
              this.loading = false;
            }
          });
        } else {
          // 本地环境，模拟上传
          setTimeout(() => {
            console.log('模拟上传:', filePath);
            const mockFileID = `/static/avatar/${fileName}`;
            
            // 保存到本地
            this.saveImageToLocal(filePath, fileName);
            
            resolve({
              success: true,
              fileID: mockFileID,
              cloudPath: `avatar/${fileName}`
            });
            this.loading = false;
          }, 1000);
        }
      });
    },
    
    // 本地环境保存图片
    saveImageToLocal(filePath, fileName) {
      // 这里应该将图片保存到指定目录
      // 由于浏览器安全限制，这里只做演示
      console.log('本地保存图片:', fileName);
      
      // 在实际应用中，可以使用 uni.saveFile 保存到本地
      // 或者将 base64 存储到 localStorage
    },
    
    // 更新用户头像
    async updateUserAvatar(fileID) {
      try {
        // 更新本地存储
        const users = storage.get('userList') || [];
        const index = users.findIndex(u => u.id === this.userInfo.id);
        
        if (index !== -1) {
          users[index].avatar = fileID;
          storage.set('userList', users);
        }
        
        // 更新当前用户信息
        const currentUser = storage.getUserInfo();
        if (currentUser && currentUser.id === this.userInfo.id) {
          currentUser.avatar = fileID;
          storage.setUserInfo(currentUser);
        }
        
        return true;
      } catch (error) {
        console.error('更新头像失败:', error);
        return false;
      }
    },
    
    // 保存用户信息
    async saveUserInfo() {
      this.loading = true;
      try {
        // 验证表单
        if (!this.form.username.trim()) {
          uni.showToast({
            title: '请输入姓名',
            icon: 'none'
          });
          return;
        }
        
        // 模拟保存到本地
        const users = storage.get('userList') || [];
        const index = users.findIndex(u => u.id === this.userInfo.id);
        
        if (index !== -1) {
          users[index] = {
            ...users[index],
            ...this.form
          };
          storage.set('userList', users);
        }
        
        // 如果是当前用户，更新本地信息
        const currentUser = storage.getUserInfo();
        if (currentUser && currentUser.id === this.userInfo.id) {
          currentUser.username = this.form.username;
          storage.setUserInfo(currentUser);
        }
        
        uni.showToast({
          title: '保存成功',
          icon: 'success'
        });
        
        // 延迟返回
        setTimeout(() => {
          uni.navigateBack();
        }, 1500);
        
      } catch (error) {
        console.error('保存失败:', error);
        uni.showToast({
          title: '保存失败',
          icon: 'none'
        });
      } finally {
        this.loading = false;
      }
    },
    
    goBack() {
      uni.navigateBack();
    }
  }
};
</script>

<style scoped>
.user-detail {
  padding: 30rpx;
  min-height: 100vh;
  background: #f5f5f5;
}

.profile-header {
  background: white;
  border-radius: 20rpx;
  padding: 40rpx 30rpx;
  margin-bottom: 30rpx;
  text-align: center;
  box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.05);
}

.avatar-section {
  margin-bottom: 30rpx;
}

.avatar {
  width: 150rpx;
  height: 150rpx;
  border-radius: 50%;
  border: 4rpx solid #f0f0f0;
  margin-bottom: 20rpx;
  cursor: pointer;
  transition: transform 0.3s;
}

.avatar:hover {
  transform: scale(1.05);
}

.change-text {
  display: block;
  color: #007aff;
  font-size: 24rpx;
  cursor: pointer;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.username {
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 10rpx;
}

.student-no {
  font-size: 24rpx;
  color: #666;
  margin-bottom: 5rpx;
}

.role {
  display: inline-block;
  background: #e8f4ff;
  color: #007aff;
  padding: 6rpx 20rpx;
  border-radius: 20rpx;
  font-size: 22rpx;
}

.form-section {
  background: white;
  border-radius: 20rpx;
  padding: 40rpx 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 20rpx rgba(0,0,0,0.05);
}

.form-item {
  margin-bottom: 30rpx;
  display: flex;
  align-items: center;
}

.form-item:last-child {
  margin-bottom: 0;
}

.label {
  width: 120rpx;
  font-size: 24rpx;
  color: #666;
  margin-right: 20rpx;
}

.input {
  flex: 1;
  height: 60rpx;
  padding: 0 20rpx;
  border: 1rpx solid #e0e0e0;
  border-radius: 8rpx;
  font-size: 24rpx;
  color: #333;
}

.input:disabled {
  background: #f9f9f9;
  color: #999;
}

.action-buttons {
  display: flex;
  gap: 20rpx;
}

.save-btn, .cancel-btn {
  flex: 1;
  height: 80rpx;
  line-height: 80rpx;
  border: none;
  border-radius: 10rpx;
  font-size: 28rpx;
  cursor: pointer;
}

.save-btn {
  background: #007aff;
  color: white;
}

.save-btn:active {
  background: #0056cc;
}

.cancel-btn {
  background: #f5f5f5;
  color: #666;
  border: 1rpx solid #e0e0e0;
}

.cancel-btn:active {
  background: #e8e8e8;
}
</style>