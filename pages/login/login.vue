<template>
  <view class="login-container">
    <view class="login-box">
      <view class="login-header">
        <image src="/static/logo.png" class="logo" mode="widthFix"></image>
        <text class="title">后台管理系统</text>
      </view>
      
      <view class="login-form">
        <view class="form-item">
          <text class="label">学号</text>
          <input 
            v-model="form.studentNo" 
            class="input" 
            placeholder="请输入学号"
            placeholder-class="placeholder"
            type="text"
            maxlength="20"
          />
        </view>
        
        <view class="form-item">
          <text class="label">密码</text>
          <input 
            v-model="form.password" 
            class="input" 
            placeholder="请输入密码"
            placeholder-class="placeholder"
            :type="showPassword ? 'text' : 'password'"
            maxlength="20"
            @confirm="handleLogin"
          />
          <text 
            class="password-toggle" 
            @click="showPassword = !showPassword"
          >
            {{ showPassword ? '隐藏' : '显示' }}
          </text>
        </view>
        
        <view class="form-item">
          <checkbox-group @change="handleRemember">
            <label>
              <checkbox :checked="rememberMe" />
              <text>记住密码</text>
            </label>
          </checkbox-group>
        </view>
        
        <button 
          class="login-btn" 
          :disabled="loading" 
          :loading="loading"
          @click="handleLogin"
        >
          {{ loading ? '登录中...' : '登录' }}
        </button>
        
        <view class="tip">
          <text>默认账号：23136501247</text>
          <text>密码：123456</text>
		  <text>姓名：冯秀清</text>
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
      form: {
        studentNo: '',
        password: ''
      },
      showPassword: false,
      rememberMe: true,
      loading: false
    };
  },
  onLoad() {
    // 检查是否有记住的账号
    const savedUser = storage.get('savedUser');
    if (savedUser) {
      this.form = { ...savedUser };
    }
  },
  methods: {
    // 模拟登录接口
    mockLogin(userInfo) {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          // 模拟查找用户
          const mockUsers = [
            { studentNo: '23136501247', username: '冯秀清', password: '123456', id: 1, roleId: 1 },
            { studentNo: '23136501248', username: '张三', password: '123456', id: 2, roleId: 2 },
            { studentNo: '23136501249', username: '李四', password: '123456', id: 3, roleId: 2 }
          ];
          
          const user = mockUsers.find(u => 
            u.studentNo === userInfo.studentNo && 
            u.password === userInfo.password
          );
          
          if (user) {
            resolve({
              code: 200,
              message: '登录成功',
              data: {
                token: 'mock_token_' + Date.now(),
                userInfo: {
                  id: user.id,
                  studentNo: user.studentNo,
                  username: user.username,
                  roleId: user.roleId
                }
              }
            });
          } else {
            reject({
              code: 401,
              message: '账号或密码错误'
            });
          }
        }, 800); // 模拟网络延迟
      });
    },
    
    handleRemember(e) {
      this.rememberMe = e.detail.value.length > 0;
    },
    
    async handleLogin() {
      // 验证表单
      if (!this.form.studentNo.trim()) {
        uni.showToast({
          title: '请输入学号',
          icon: 'none'
        });
        return;
      }
      
      if (!this.form.password.trim()) {
        uni.showToast({
          title: '请输入密码',
          icon: 'none'
        });
        return;
      }
      
      this.loading = true;
      
      try {
        // 调用模拟登录
        const result = await this.mockLogin(this.form);
        
        if (result.code === 200) {
          const { token, userInfo } = result.data;
          
          // 存储登录信息
          storage.setToken(token);
          storage.setUserInfo(userInfo);
          
          // 记住密码
          if (this.rememberMe) {
            storage.set('savedUser', this.form);
          } else {
            storage.remove('savedUser');
          }
          
          // 跳转到首页
          uni.switchTab({
            url: '/pages/index/index',
            success: () => {
              uni.showToast({
                title: '登录成功',
                icon: 'success'
              });
            }
          });
        } else {
          uni.showToast({
            title: result.message || '登录失败',
            icon: 'none'
          });
        }
      } catch (error) {
        console.error('登录失败:', error);
        uni.showToast({
          title: error.message || '登录失败',
          icon: 'none'
        });
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.login-container {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20rpx;
  
  .login-box {
    width: 100%;
    max-width: 500rpx;
    background: #fff;
    border-radius: 20rpx;
    padding: 60rpx 40rpx;
    box-shadow: 0 20rpx 60rpx rgba(0,0,0,0.1);
    
    .login-header {
      text-align: center;
      margin-bottom: 60rpx;
      
      .logo {
        width: 120rpx;
        height: 120rpx;
        margin-bottom: 20rpx;
      }
      
      .title {
        font-size: 36rpx;
        font-weight: bold;
        color: #333;
        display: block;
      }
    }
    
    .login-form {
      .form-item {
        margin-bottom: 40rpx;
        position: relative;
        
        .label {
          display: block;
          font-size: 28rpx;
          color: #666;
          margin-bottom: 10rpx;
        }
        
        .input {
          width: 100%;
          height: 80rpx;
          padding: 0 20rpx;
          border: 2rpx solid #e0e0e0;
          border-radius: 10rpx;
          font-size: 28rpx;
          transition: border-color 0.3s;
          
          &:focus {
            border-color: #007aff;
          }
        }
        
        .placeholder {
          color: #999;
        }
        
        .password-toggle {
          position: absolute;
          right: 20rpx;
          bottom: 20rpx;
          color: #007aff;
          font-size: 24rpx;
        }
        
        checkbox {
          margin-right: 10rpx;
        }
        
        label {
          font-size: 24rpx;
          color: #666;
        }
      }
      
      .login-btn {
        width: 100%;
        height: 80rpx;
        background: #007aff;
        color: #fff;
        border: none;
        border-radius: 10rpx;
        font-size: 32rpx;
        margin-top: 20rpx;
        
        &:disabled {
          background: #ccc;
        }
      }
      
      .tip {
        margin-top: 30rpx;
        text-align: center;
        font-size: 24rpx;
        color: #999;
        
        text {
          display: block;
          margin-bottom: 10rpx;
        }
      }
    }
  }
}
</style>